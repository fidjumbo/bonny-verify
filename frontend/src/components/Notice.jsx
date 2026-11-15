import { AlertCircle, CheckCircle2, Info } from "lucide-react";

export default function Notice({ type = "info", children, onClose }) {
  const Icon =
    type === "error" ? AlertCircle : type === "success" ? CheckCircle2 : Info;
  return (
    <div className={`notice notice-${type}`} role="status">
      <Icon size={18} />
      <span>{children}</span>
      {onClose && (
        <button
          className="notice-close"
          onClick={onClose}
          aria-label="Dismiss notice"
        >
          ×
        </button>
      )}
    </div>
  );
}
