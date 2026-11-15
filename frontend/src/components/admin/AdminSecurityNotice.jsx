import { ShieldCheck, LockKeyhole } from "lucide-react";

export default function AdminSecurityNotice({ user }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-red-100 bg-red-50 p-4 sm:p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
        <ShieldCheck size={23} />
      </div>

      <div className="min-w-0">
        <h2 className="font-semibold text-red-900">
          Administrative access
        </h2>

        <p className="mt-1 text-sm leading-6 text-red-800/80">
          This area is restricted to authorized platform accounts.
          Administrative permissions are controlled by the backend.
        </p>

        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold capitalize text-red-700">
          <LockKeyhole size={13} />
          {user?.role?.replace("_", " ")}
        </div>
      </div>
    </div>
  );
}