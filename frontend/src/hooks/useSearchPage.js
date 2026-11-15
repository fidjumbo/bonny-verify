import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { searchApi, unwrapData } from "../api.js";

const emptyResults = {
  users: [],
  jobs: [],
  opportunities: [],
  books: [],
};

export default function useSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(q);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const searchQuery = useQuery({
    queryKey: ["global-search", q],

    queryFn: async () => {
      const response = await searchApi.search({
        q,
        page: 1,
        limit: 20,
      });

      const body = unwrapData(response);

      return {
        users: Array.isArray(body?.users) ? body.users : [],
        jobs: Array.isArray(body?.jobs) ? body.jobs : [],
        opportunities: Array.isArray(body?.opportunities)
          ? body.opportunities
          : [],
        books: Array.isArray(body?.books) ? body.books : [],
      };
    },

    enabled: q.trim().length >= 2,
  });

  const handleSearch = (event) => {
    event.preventDefault();

    const trimmedQuery = searchInput.trim();

    if (trimmedQuery.length < 2 || trimmedQuery.length > 100) {
      return;
    }

    setSearchParams({ q: trimmedQuery });
    setActiveCategory("all");
  };

  return {
    q,
    searchInput,
    setSearchInput,
    activeCategory,
    setActiveCategory,
    handleSearch,
    results: searchQuery.data || emptyResults,
    isLoading: searchQuery.isLoading,
    isError: searchQuery.isError,
    error: searchQuery.error,
  };
}