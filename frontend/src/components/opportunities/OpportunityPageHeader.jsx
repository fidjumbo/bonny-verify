
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function OpportunityPageHeader() {
  return (
    <>
      <Link
        to="/opportunities"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-red-600"
      >
        <ArrowLeft size={17} />
        All opportunities
      </Link>

      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-red-600">
          COMMUNITY CONTRIBUTION
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Post an opportunity
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Share a scholarship, grant, fundraiser or empowerment
          programme that can make a difference in your community.
        </p>
      </div>
    </>
  );
}
