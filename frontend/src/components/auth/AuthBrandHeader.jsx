import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function AuthBrandHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-5 sm:px-8 lg:px-10">
      <Link to="/" className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-700 text-white">
          <ShieldCheck size={24} />
        </span>

        <span>
          <span className="block text-lg font-bold tracking-tight">
            Bonny <span className="text-red-700">Verify</span>
          </span>
          <span className="block text-xs text-slate-500">
            Community. Opportunity. Heritage.
          </span>
        </span>
      </Link>
    </header>
  );
}