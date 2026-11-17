
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import useAuthPage from "../hooks/useAuthPage";

import AuthBrandHeader from "../components/auth/AuthBrandHeader";
import AuthWelcomePanel from "../components/auth/AuthWelcomePanel";
import AuthMessages from "../components/auth/AuthMessages";
import AuthForm from "../components/auth/AuthForm";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";

  const { isAuthenticated } = useAuth();

  const {
    passwordResetSuccess,
    form,
    compounds,
    lookupsLoading,
    loading,
    error,
    success,
    requiresVerification,
    update,
    submit,
    today,
  } = useAuthPage(mode);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="min-h-screen bg-white text-slate-900 p-2">
      <AuthBrandHeader />

      <div className="mx-auto grid min-h-[calc(100vh-85px)] w-full max-w-7xl grid-cols-1 lg:grid-cols-2">
        <AuthWelcomePanel isRegister={isRegister} />

        <section className="flex items-start justify-center px-5 py-8 sm:px-8 sm:py-12 lg:items-center lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-red-700 lg:hidden"
            >
              <ArrowLeft size={17} />
              Back to home
            </Link>

            <div className="mb-8">
              <p className="text-xs font-bold tracking-[0.2em] text-red-700">
                {isRegister ? "GET STARTED" : "GOOD TO SEE YOU"}
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {isRegister
                  ? "Create your account"
                  : "Sign in to your account"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {isRegister
                  ? "Enter your details to join the Bonny Verify community."
                  : "Enter your email and password to continue."}
              </p>
            </div>

            <AuthMessages
              passwordResetSuccess={passwordResetSuccess}
              isRegister={isRegister}
              error={error}
              success={success}
              requiresVerification={requiresVerification}
            />

            {(!isRegister || !success) && (
              <AuthForm
                form={form}
                update={update}
                submit={submit}
                isRegister={isRegister}
                loading={loading}
                compounds={compounds}
                lookupsLoading={lookupsLoading}
                today={today}
              />
            )}

            <p className="mt-7 text-center text-sm text-slate-600">
              {isRegister
                ? "Already have an account?"
                : "New to Bonny Verify?"}{" "}
              <Link
                to={isRegister ? "/login" : "/register"}
                className="font-semibold text-red-700 hover:text-red-800"
              >
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              By continuing, you agree to use Bonny Verify responsibly and
              respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
