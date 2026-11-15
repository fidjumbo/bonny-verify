import { useQuery } from "@tanstack/react-query";
import { jobApi, unwrapData } from "../api.js";

export default function useAdminDashboard() {
  const query = useQuery({
    queryKey: ["admin-jobs"],
    queryFn: () => jobApi.list({ page: 1, limit: 10 }),
  });

  const data = unwrapData(query.data);
  const jobs = Array.isArray(data) ? data : data?.items || data?.jobs || [];

  return {
    query,
    data,
    jobs,
  };
}