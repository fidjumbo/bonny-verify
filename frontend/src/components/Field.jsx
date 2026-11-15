export default function Field({
  label,
  error,
  hint,
  as = "input",
  options = [],
  className = "",
  ...props
}) {
  const common = { className: `field-control ${className}`, ...props };
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {props.required && <b className="required-mark"> *</b>}
      </span>
      {as === "textarea" ? (
        <textarea {...common} rows={props.rows || 4} />
      ) : as === "select" ? (
        <select {...common}>
          <option value="">Choose {label.toLowerCase()}</option>
          {options.map((option) => {
            const value = typeof option === "string" ? option : option.value;
            const text = typeof option === "string" ? option : option.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
      ) : (
        <input {...common} />
      )}
      {hint && <small className="field-hint">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
