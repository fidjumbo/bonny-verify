import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Plus,
  Search,
  Users,
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  Gift,
  Trash2,
} from "lucide-react";

import { opportunityApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

const categories = [
  "All categories",
  "scholarship",
  "grant",
  "fundraising",
  "empowerment",
  "other",
];

function getOpportunityItems(response) {
  const data = unwrapData(response);

  return Array.isArray(data)
    ? data
    : data?.items || data?.opportunities || data?.results || [];
}

function categoryIcon(category) {
  const icons = {
    scholarship: GraduationCap,
    grant: Gift,
    fundraising: HeartHandshake,
    empowerment: BriefcaseBusiness,
  };

  return icons[category?.toLowerCase()] || CalendarDays;
}

export default function OpportunitiesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");

  const queryClient = useQueryClient();
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const deleteMutation = useMutation({
    mutationFn: (id) => opportunityApi.remove(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["opportunities", "mine"] });

      setSelectedOpportunity(null);
      setDeleteError("");
    },

    onError: (error) => {
      setDeleteError(
        getErrorMessage(error, "Unable to delete this opportunity."),
      );
    },
  });

  const query = useQuery({
    queryKey: ["opportunities", activeTab, search, category],
    queryFn: () => {
      const params = {
        page: 1,
        limit: 12,
        ...(search.trim() ? { q: search.trim() } : {}),
        ...(category !== "All categories" ? { category } : {}),
      };

      return activeTab === "mine"
        ? opportunityApi.mine(params)
        : opportunityApi.list(params);
    },
    staleTime: 30_000,
  });

  const items = getOpportunityItems(query.data);

  return (
    <div className="w-full space-y-6 pb-8 p-2">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <PageHeader
          eyebrow="COMMUNITY SUPPORT"
          title="Opportunities for everyone"
          description="Discover scholarships, grants, fundraisers and empowerment programmes."
        />

        <Link
          to="/opportunities/create"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
        >
          <Plus size={18} />
          Post opportunity
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200">
          {[
            { id: "all", label: "All opportunities" },
            { id: "mine", label: "My opportunities" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 focus-within:border-red-400">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunities..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-red-400"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All categories"
                  ? item
                  : item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {query.isLoading ? (
        <Loading label="Loading opportunities..." />
      ) : query.isError ? (
        <Notice type="error">
          {getErrorMessage(query.error, "Unable to load opportunities.")}
        </Notice>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <CalendarDays size={26} />
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            {activeTab === "mine"
              ? "You haven't posted any opportunities"
              : "No opportunities found"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {activeTab === "mine"
              ? "Create an opportunity and help someone in your community."
              : "Check back later or search for another opportunity."}
          </p>

          {activeTab === "mine" && (
            <Link
              to="/opportunities/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Plus size={17} />
              Post an opportunity
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-900">
                {items.length}
              </span>{" "}
              opportunities displayed
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {items.map((item) => {
              const Icon = categoryIcon(item.category || item.type);
              const id = item._id || item.id;
              const creator = item.createdBy;

              return (
                <article
                  key={id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-red-200 hover:shadow-md"
                >
                  {(item.imageUrl || item.image) && (
                    <div className="h-44 overflow-hidden bg-slate-100 sm:h-48">
                      <img
                        src={item.imageUrl || item.image}
                        alt={item.title || "Opportunity"}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                          <Icon size={21} />
                        </div>

                        <div className="min-w-0">
                          <span className="text-xs font-semibold uppercase tracking-wide text-red-600">
                            {item.category || "Opportunity"}
                          </span>
                          <p className="truncate text-xs text-slate-400">
                            {creator
                              ? `${creator.firstName || ""} ${creator.surname || ""}`.trim()
                              : "Community opportunity"}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {item.status || "Published"}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-slate-900">
                      {item.title || "Community opportunity"}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                      {item.description ||
                        "Open this opportunity to learn more."}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-slate-100 pt-4">
                      <span className="flex items-center gap-2 text-xs text-slate-500">
                        <MapPin size={15} className="text-slate-400" />
                        {item.address || item.location || "Bonny Island"}
                      </span>

                      {item.deadline && (
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                          <CalendarDays size={15} className="text-slate-400" />
                          {new Date(item.deadline).toLocaleDateString()}
                        </span>
                      )}

                      {item.applicationsCount !== undefined && (
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                          <Users size={15} className="text-slate-400" />
                          {item.applicationsCount} applicants
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      {activeTab === "mine" && (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setSelectedOpportunity(item);
                          }}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      )}

                      <Link
                        to={`/opportunities/${id}`}
                        className="ml-auto inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                      >
                        View opportunity
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {selectedOpportunity && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <Trash2 size={23} />
      </div>

      <h2 className="mt-4 text-lg font-bold text-slate-900">
        Delete opportunity?
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Are you sure you want to delete
        {" "}
        <span className="font-semibold text-slate-800">
          {selectedOpportunity.title}
        </span>
        ? It will no longer be visible to you or other users.
      </p>

      {deleteError && (
        <div className="mt-4">
          <Notice type="error">{deleteError}</Notice>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

        <button
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() => {
            setSelectedOpportunity(null);
            setDeleteError("");
          }}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() =>
            deleteMutation.mutate(
              selectedOpportunity._id || selectedOpportunity.id
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 size={16} />
          {deleteMutation.isPending ? "Deleting..." : "Yes, delete"}
        </button>

      </div>
    </div>
  </div>
)}
    </div>
  );
}
