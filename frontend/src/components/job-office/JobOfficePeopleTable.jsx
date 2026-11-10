
import { formatDate } from "./jobOfficeUtils.js";
import Avatar from "../Avatar.jsx";

export default function JobOfficePeopleTable({
  people,
  updatingUserId,
  handleEmploymentStatusChange,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Person
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Phone
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Indigene status
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Compound
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Registered
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Employment status
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {people.map((person) => (
            <tr key={person._id || person.id}>
              <td className="px-5 py-4">
  <Avatar
    user={person}
    size="md"
  />

  <p className="mt-1 text-xs text-slate-500">
    {person.email || "No email"}
  </p>
</td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {person.phone || "—"}
              </td>

              <td className="px-5 py-4 text-sm capitalize text-slate-600">
                {(person.indigeneStatus || "undisclosed").replace(
                  "_",
                  " "
                )}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {person.compound || "—"}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {formatDate(person.createdAt)}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {formatDate(person.createdAt)}
              </td>

              {/* Employment status dropdown */}
              <td className="px-5 py-4">
                <select
                  value={person.employmentStatus}
                  onChange={(event) =>
                    handleEmploymentStatusChange(
                      person,
                      event.target.value
                    )
                  }
                  disabled={updatingUserId === person._id}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm capitalize text-slate-700 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
                >
                  <option value="employed">Employed</option>
                  <option value="self-employed">Self-employed</option>
                  <option value="unemployed">Unemployed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
