import { Link } from "react-router-dom";

export default function AuthMessages({
  passwordResetSuccess,
  isRegister,
  error,
  success,
  requiresVerification,
}) {
  return (
    <>
      {passwordResetSuccess && !isRegister && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
        >
          {passwordResetSuccess}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {success && isRegister && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-sm leading-6 text-green-800"
        >
          <p className="font-semibold">Registration successful</p>
          <p className="mt-1">{success}</p>
          <p className="mt-3">
            {requiresVerification
              ? "Verify your email before signing in. "
              : "You can now "}
            <Link
              to="/login"
              className="font-semibold underline underline-offset-2"
            >
              sign in here
            </Link>
            .
          </p>
        </div>
      )}
    </>
  );
}