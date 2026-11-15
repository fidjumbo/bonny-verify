import Loading from "./Loading.jsx";
import Notice from "./Notice.jsx";
export default function DataState({
  loading,
  error,
  children,
  label = "Loading...",
}) {
  if (loading) return <Loading label={label} />;
  if (error) return <Notice type="error">{error}</Notice>;
  return children;
}
