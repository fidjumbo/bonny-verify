import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function AuthWelcomePanel({ isRegister }) {
  return (
    <section className="relative hidden overflow-hidden rounded-3xl bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
      <Link
        to="/"
        className="inline-flex w-fit items-center gap-2 text-sm text-slate-300 transition hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to home
      </Link>

      <div className="max-w-lg">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold tracking-wider text-red-300">
          <ShieldCheck size={16} />
          YOUR COMMUNITY, CONNECTED
        </div>

        <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
          {isRegister
            ? "Your next chapter starts here."
            : "Welcome back to Bonny."}
        </h1>

        <p className="mt-6 text-base leading-8 text-slate-300">
          {isRegister
            ? "Create your account to discover work, access opportunities and help preserve our shared heritage."
            : "Sign in to continue exploring jobs, community opportunities and our Ibani heritage."}
        </p>
      </div>

      <div className="flex items-center gap-4 border-t border-white/10 pt-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-700">
          <ShieldCheck size={22} />
        </span>

        <div>
          <p className="font-semibold">One place to move forward</p>
          <p className="mt-1 text-sm text-slate-400">
            Jobs · Opportunities · Language & History
          </p>
        </div>
      </div>
    </section>
  );
}