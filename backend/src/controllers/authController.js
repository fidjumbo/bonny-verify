import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { z } from "zod";
import { User } from "../models/User.js";
import { Lookup } from "../models/Lookup.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";
import { sendVerificationEmail } from "../services/emailService.js";
import { sendPasswordResetEmail } from "../services/emailService.js";

const EMAIL_VERIFICATION_REQUIRED =
  process.env.DISABLE_EMAIL_VERIFICATION_FOR_TESTING !== "true";


const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional().default(""),
  surname: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  dateOfBirth: z.coerce.date(),
  employmentStatus: z.enum(["employed", "unemployed"]),
  password: z.string().min(10).max(128),
  indigeneStatus: z.enum([
    "indigene",
    "non_indigene",
    "undisclosed"
  ]).default("undisclosed"),
  compound: z.string().trim().max(100).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128)
});

function tokenFor(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      issuer: "bonny-verify"
    }
  );
}

export async function register(req, res) {
  const input = registerSchema.parse(req.body);
  const email = input.email.toLowerCase();

  if (input.dateOfBirth >= new Date()) {
    throw new HttpError(400, "Enter a valid date of birth.");
  }

  if (
    input.indigeneStatus !== "indigene" &&
    input.compound
  ) {
    throw new HttpError(
      400,
      "Only users identifying as indigenes can select a compound."
    );
  }

  if (input.indigeneStatus === "indigene" && !input.compound) {
    throw new HttpError(
      400,
      "Please select your family or compound."
    );
  }

  if (input.compound) {
    const validCompound = await Lookup.exists({
      kind: "compound",
      name: input.compound,
      active: true
    });

    if (!validCompound) {
      throw new HttpError(
        400,
        "Select a valid compound from the available list."
      );
    }
  }

  const exists = await User.exists({
    email,
    deletedAt: null
  });

  if (exists) {
    throw new HttpError(
      409,
      "An account with this email already exists."
    );
  }

  const passwordHash = await User.hashPassword(input.password);

    const verificationToken = EMAIL_VERIFICATION_REQUIRED
    ? crypto.randomBytes(32).toString("hex")
    : null;

  const verificationTokenHash = verificationToken
    ? crypto.createHash("sha256").update(verificationToken).digest("hex")
    : undefined;

  const user = await User.create({
    firstName: input.firstName,
    middleName: input.middleName,
    surname: input.surname,
    email,
    dateOfBirth: input.dateOfBirth,
    employmentStatus: input.employmentStatus,
    passwordHash,
    indigeneStatus: input.indigeneStatus,
    compound:
      input.indigeneStatus === "indigene"
        ? input.compound
        : null,

    status: EMAIL_VERIFICATION_REQUIRED ? "pending" : "active",
    emailVerifiedAt: EMAIL_VERIFICATION_REQUIRED ? null : new Date(),

    emailVerificationTokenHash: verificationTokenHash,
    emailVerificationExpiresAt: EMAIL_VERIFICATION_REQUIRED
      ? new Date(Date.now() + 30 * 60 * 1000)
      : undefined
  });

  if (EMAIL_VERIFICATION_REQUIRED) {
    try {
      await sendVerificationEmail({
        email: user.email,
        firstName: user.firstName,
        token: verificationToken
      });
    } catch (error) {
      await User.deleteOne({ _id: user._id });

      console.error("Registration email failed:", error.message);

      throw new HttpError(
        502,
        "We couldn't send your verification email. Please try again later."
      );
    }
  }

  res.status(201).json({
    data: {
      message: EMAIL_VERIFICATION_REQUIRED
        ? "Account created. Check your email to verify your address."
        : "Account created successfully. You can now sign in.",
      email: user.email,
      requiresVerification: EMAIL_VERIFICATION_REQUIRED
    }
  });
}

export async function verifyEmail(req, res) {
  const token = req.query.token;

  if (typeof token !== "string" || !token) {
    throw new HttpError(400, "The verification link is invalid.");
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const now = new Date();

  // First, atomically verify the account using a valid, unused token.
  // Atomic updating prevents simultaneous requests from consuming the
  // same token inconsistently.
  const user = await User.findOneAndUpdate(
    {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: { $gt: now },
      emailVerifiedAt: null,
      deletedAt: null
    },
    {
      $set: {
        emailVerifiedAt: now,
        status: "active",
        emailVerificationConsumedTokenHash: tokenHash
      },
      $unset: {
        emailVerificationTokenHash: "",
        emailVerificationExpiresAt: ""
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (user) {
    return res.json({
      data: {
        message: "Your email has been verified. You can now sign in."
      }
    });
  }

  // If the token was already consumed successfully, return success
  // instead of incorrectly reporting that the link is invalid.
  const alreadyVerified = await User.findOne({
    emailVerificationConsumedTokenHash: tokenHash,
    emailVerifiedAt: { $ne: null },
    deletedAt: null
  }).select("+emailVerificationConsumedTokenHash");

  if (alreadyVerified) {
    return res.json({
      data: {
        message: "Your email has already been verified. You can sign in."
      }
    });
  }

  throw new HttpError(
    400,
    "This verification link is invalid or has expired. Please request a new one."
  );
}

export async function login(req, res) {
  const input = loginSchema.parse(req.body);

  const user = await User.findOne({
    email: input.email.toLowerCase(),
    deletedAt: null
  }).select("+passwordHash");

  if (!user || !(await user.comparePassword(input.password))) {
    throw new HttpError(401, "Invalid email or password.");
  }

  if (!user.emailVerifiedAt) {
    throw new HttpError(
      403,
      "Please verify your email before signing in."
    );
  }

  if (user.status !== "active") {
    throw new HttpError(403, "Your account is not active.");
  }

  const refreshToken = createRefreshToken(user);

  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save();

  setRefreshCookie(res, refreshToken);

  const safeUser = user.toObject();
  delete safeUser.passwordHash;
  delete safeUser.refreshTokenHash;

  res.json({
    data: {
      user: safeUser,
      accessToken: tokenFor(user),
      tokenType: "Bearer",
      expiresIn: env.JWT_ACCESS_EXPIRES_IN
    }
  });
}

export async function me(req, res) {
  res.json({ data: { user: req.user } });
}

function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function refreshTokenExpiryMs() {
  const value = env.JWT_REFRESH_EXPIRES_IN;
  const match = /^(\d+)([smhd])$/.exec(value);

  if (!match) {
    throw new Error("Invalid JWT_REFRESH_EXPIRES_IN value.");
  }

  const amount = Number(match[1]);
  const units = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return amount * units[match[2]];
}

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: refreshTokenExpiryMs()
  };
}

function setRefreshCookie(res, token) {
  res.cookie("bv_refresh", token, refreshCookieOptions());
}

function createRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, jti: crypto.randomUUID() },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      issuer: "bonny-verify"
    }
  );
}


export async function refreshToken(req, res) {
  const oldToken = req.cookies?.bv_refresh;

  if (!oldToken) {
    throw new HttpError(401, "Refresh token missing. Please sign in again.");
  }

  let payload;

  try {
    payload = jwt.verify(oldToken, env.JWT_REFRESH_SECRET, {
      issuer: "bonny-verify"
    });
  } catch {
    throw new HttpError(401, "Refresh token is invalid or expired.");
  }

  const newRefreshToken = createRefreshToken({
    id: payload.sub
  });

  const user = await User.findOneAndUpdate(
    {
      _id: payload.sub,
      refreshTokenHash: hashRefreshToken(oldToken),
      status: "active",
      deletedAt: null,
      emailVerifiedAt: { $ne: null }
    },
    {
      $set: {
        refreshTokenHash: hashRefreshToken(newRefreshToken)
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!user) {
    throw new HttpError(401, "Session expired. Please sign in again.");
  }

  setRefreshCookie(res, newRefreshToken);

  res.json({
    data: {
      accessToken: tokenFor(user),
      tokenType: "Bearer",
      expiresIn: env.JWT_ACCESS_EXPIRES_IN
    }
  });
}

export async function logout(req, res) {
  const oldToken = req.cookies?.bv_refresh;

  if (oldToken) {
    try {
      const payload = jwt.verify(oldToken, env.JWT_REFRESH_SECRET, {
        issuer: "bonny-verify"
      });

      await User.updateOne(
        {
          _id: payload.sub,
          refreshTokenHash: hashRefreshToken(oldToken)
        },
        {
          $unset: { refreshTokenHash: "" }
        }
      );
    } catch {
      // Clear the cookie even if the token is already invalid or expired.
    }
  }

  res.clearCookie("bv_refresh", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth"
  });

  res.json({
    data: { message: "Logged out successfully." }
  });
}


const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254)
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(10).max(128)
});

export async function forgotPassword(req, res) {

    if (!EMAIL_VERIFICATION_REQUIRED) {
    throw new HttpError(
      503,
      "Password recovery is temporarily unavailable during testing."
    );
  }

  const input = forgotPasswordSchema.parse(req.body);
  const email = input.email.toLowerCase();

  const user = await User.findOne({
    email,
    deletedAt: null,
    status: "active",
    emailVerifiedAt: { $ne: null }
  });

  // Always return the same response to avoid revealing account existence.
  const message =
    "If an active account exists with that email, a password reset link has been sent.";

  if (!user) {
    return res.json({ data: { message } });
  }

  const token = crypto.randomBytes(32).toString("hex");

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await user.save();

  try {
    await sendPasswordResetEmail({
      email: user.email,
      firstName: user.firstName,
      token
    });
  } catch (error) {
    // Remove the reset token if email delivery fails.
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();

    console.error("Password reset email failed:", error.message);

    throw new HttpError(
      502,
      "We couldn't send the password reset email. Please try again later."
    );
  }

  res.json({ data: { message } });
}

export async function resetPassword(req, res) {

    if (!EMAIL_VERIFICATION_REQUIRED) {
    throw new HttpError(
      503,
      "Password recovery is temporarily unavailable during testing."
    );
  }

  const input = resetPasswordSchema.parse(req.body);

  const tokenHash = crypto
    .createHash("sha256")
    .update(input.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
    deletedAt: null,
    status: "active",
    emailVerifiedAt: { $ne: null }
  }).select("+passwordResetTokenHash +passwordResetExpiresAt");

  if (!user) {
    throw new HttpError(
      400,
      "This password reset link is invalid or has expired. Please request another one."
    );
  }

  user.passwordHash = await User.hashPassword(input.password);

  // Invalidate the reset link and log the user out of existing sessions.
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.refreshTokenHash = undefined;

  await user.save();

  res.json({
    data: {
      message: "Your password has been reset successfully. You can now sign in."
    }
  });
}

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128),
});

export async function changePassword(req, res) {
  const input = changePasswordSchema.parse(req.body);

  const user = await User.findOne({
    _id: req.user.id,
    status: "active",
    deletedAt: null,
    emailVerifiedAt: { $ne: null },
  }).select("+passwordHash");

  if (!user) {
    throw new HttpError(404, "Account not found.");
  }

  const isCurrentPasswordValid = await user.comparePassword(
    input.currentPassword
  );

  if (!isCurrentPasswordValid) {
    throw new HttpError(400, "Your current password is incorrect.");
  }

  if (input.currentPassword === input.newPassword) {
    throw new HttpError(
      400,
      "Your new password must be different from your current password."
    );
  }

  user.passwordHash = await User.hashPassword(input.newPassword);

  // Invalidate the current refresh session.
  user.refreshTokenHash = undefined;

  await user.save();

  res.clearCookie("bv_refresh", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
  });

  res.json({
    data: {
      message: "Password changed successfully. Please sign in again.",
    },
  });
}
