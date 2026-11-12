export async function sendVerificationEmail({ email, firstName, token }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const appUrl = process.env.APP_BASE_URL || "http://localhost:5173";

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing from the backend environment.");
  }

  const verificationUrl = new URL("/verify-email", appUrl);
  verificationUrl.searchParams.set("token", token);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Verify your Bonny Verify email address",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222">
          <h2>Welcome to Bonny Verify, ${escapeHtml(firstName)}!</h2>
          <p>Please verify your email address to activate your account.</p>
          <p>
            <a href="${verificationUrl.toString()}"
               style="display:inline-block;padding:12px 20px;background:#b91c1c;color:#fff;text-decoration:none;border-radius:6px">
              Verify my email
            </a>
          </p>
          <p>This link expires in 30 minutes.</p>
          <p>If you didn't create this account, you can ignore this email.</p>
        </div>
      `
    })
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Resend email request failed:", response.status, details);
    throw new Error("Unable to send the verification email.");
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}


export async function sendPasswordResetEmail({ email, firstName, token }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const appUrl = process.env.APP_BASE_URL || "http://localhost:5173";

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing from the backend environment.");
  }

  const resetUrl = new URL("/reset-password", appUrl);
  resetUrl.searchParams.set("token", token);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Reset your Bonny Verify password",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222">
          <h2>Hello ${escapeHtml(firstName)}!</h2>
          <p>We received a request to reset your Bonny Verify password.</p>
          <p>
            <a href="${resetUrl.toString()}"
               style="display:inline-block;padding:12px 20px;background:#b91c1c;color:#fff;text-decoration:none;border-radius:6px">
              Reset my password
            </a>
          </p>
          <p>This link expires in 30 minutes and can only be used once.</p>
          <p>If you didn't request a password reset, you can ignore this email.</p>
        </div>
      `
    })
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Resend password reset request failed:", response.status, details);
    throw new Error("Unable to send the password reset email.");
  }
}
