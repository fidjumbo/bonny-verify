import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, CheckCircle2, XCircle, LoaderCircle } from "lucide-react";
import { authApi, getErrorMessage } from "../api.js";

const verificationRequests = new Map();

function verifyEmailOnce(token) {
  if (!verificationRequests.has(token)) {
    const request = authApi.verifyEmail(token).catch((error) => {
      verificationRequests.delete(token);
      throw error;
    });

    verificationRequests.set(token, request);
  }

  return verificationRequests.get(token);
}

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function verifyEmail() {
      if (!token) {
        setStatus("error");
        setMessage("This verification link is missing its token. Please open the complete link from your email.");
        return;
      }

      try {
        const response = await verifyEmailOnce(token);
        const data = response?.data?.data ?? response?.data;

        if (!cancelled) {
          setStatus("success");
          setMessage(
            data?.message || "Your email has been verified. You can now sign in."
          );
        }
      } catch (error) {
        if (!cancelled) {
          setStatus("error");
          setMessage(
            getErrorMessage(
              error,
              "We could not verify your email. The link may have expired or already been used."
            )
          );
        }
      }
    }

    verifyEmail();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <Link
          to="/"
          className="mb-8 inline-flex items-center justify-center gap-2 text-xl font-bold text-gray-900"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <ShieldCheck size={24} />
          </span>
          <span>
            Bonny <span className="text-red-700">Verify</span>
          </span>
        </Link>

        <div className="mb-5 flex justify-center">
          {status === "loading" && (
            <LoaderCircle className="animate-spin text-red-700" size={48} />
          )}

          {status === "success" && (
            <CheckCircle2 className="text-green-600" size={48} />
          )}

          {status === "error" && (
            <XCircle className="text-red-700" size={48} />
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          {status === "loading"
            ? "Verifying your email"
            : status === "success"
              ? "Email verified"
              : "Verification failed"}
        </h1>

        <p className="mt-3 break-words text-sm leading-6 text-gray-600">
          {status === "loading"
            ? "Please wait while we verify your email address."
            : message}
        </p>

        {status === "success" && (
          <Link
            to="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-red-700 px-5 py-3 font-semibold text-white transition hover:bg-red-800"
          >
            Continue to sign in
          </Link>
        )}

        {status === "error" && (
          <Link
            to="/register"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-red-700 px-5 py-3 font-semibold text-white transition hover:bg-red-800"
          >
            Return to registration
          </Link>
        )}

        <Link
          to="/"
          className="mt-5 inline-block text-sm font-medium text-gray-600 hover:text-red-700"
        >
          Back to home
        </Link>
      </section>
    </main>
  );
}