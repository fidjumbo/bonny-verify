
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, UsersRound, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { adminApi, unwrapData } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Avatar from "../components/Avatar.jsx";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const usersQuery = useQuery({
    queryKey: ["admin-users", search, filter, page],
    queryFn: async () =>
      unwrapData(
        await adminApi.users({
          search: search.trim(),
          indigeneStatus: filter,
          page,
          limit: 20,
        })
      ),
    placeholderData: (previousData) => previousData,
  });

  const users = usersQuery.data?.users || [];
  const pagination = usersQuery.data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  function changeFilter(value) {
    setFilter(value);
    setPage(1);
  }

  return (
    <div className="page-stack p-2">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="User Management"
        description="View and manage registered Bonny Verify accounts."
      />

      <section className="content-card space-y-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-red-50 p-3 text-red-600">
            <UsersRound size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Registered users</p>
            <h2 className="text-2xl font-bold text-slate-900">
              {usersQuery.isLoading
                ? "—"
                : (pagination.total ?? 0).toLocaleString()}
            </h2>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, email or phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => changeFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400"
          >
            <option value="all">All users</option>
            <option value="indigene">Indigenes</option>
            <option value="non_indigene">Non-indigenes</option>
          </select>
        </div>

        {usersQuery.isLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading users...
          </p>
        ) : usersQuery.isError ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Unable to load users. Please try again.
          </p>
        ) : users.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
            No users found.
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {users.map((person) => (
                <div
                  key={person._id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Avatar
                      user={person}
                      size="md"
                      className="min-w-0"
                    />

                    <div className="mt-2 space-y-1 pl-12 text-xs text-slate-500">
                      <p className="break-all">{person.email}</p>
                      {person.phone && <p>{person.phone}</p>}
                      {person.compound && (
                        <p>Compound: {person.compound}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
                      {person.indigeneStatus === "indigene"
                        ? "Indigene"
                        : person.indigeneStatus === "non_indigene"
                          ? "Non-indigene"
                          : "Undisclosed"}
                    </span>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                      {person.status}
                    </span>

                    <Link
                      to={`/profile/${person._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View profile
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Page {pagination.page || page} of {totalPages} ·{" "}
                {(pagination.total || 0).toLocaleString()} users
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || usersQuery.isFetching}
                  onClick={() => setPage((current) => current - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages || usersQuery.isFetching}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
