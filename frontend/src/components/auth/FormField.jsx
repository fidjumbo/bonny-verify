const inputClass =
  "mt-2 box-border w-full min-w-0 max-w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-600 focus:ring-2 focus:ring-red-100";

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  min,
  max,
  options,
  minLength,
}) {
  const sharedProps = {
    id: name,
    name,
    value,
    onChange,
    required,
    autoComplete,
    minLength,
    className: inputClass,
  };

  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>

      {options ? (
        <select {...sharedProps}>
          <option value="">Select an option</option>
          {options.map((option) => {
            const item =
              typeof option === "string"
                ? { value: option, label: option }
                : option;

            return (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          {...sharedProps}
          type={type}
          placeholder={placeholder}
          min={min}
          max={max}
        />
      )}
    </div>
  );
}