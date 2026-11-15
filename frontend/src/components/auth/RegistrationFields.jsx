
import FormField from "./FormField";

export default function RegistrationFields({
  form,
  update,
  compounds,
  today,
  lookupsLoading,
}) {
  return (
    <>
      <FormField
        label="Are you an indigene of Bonny?"
        name="indigeneStatus"
        value={form.indigeneStatus}
        onChange={update}
        options={[
          { value: "indigene", label: "Yes, I am an indigene" },
          {
            value: "non_indigene",
            label: "No, I am not an indigene",
          },
        ]}
        required
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          label="First name"
          name="firstName"
          value={form.firstName}
          onChange={update}
          placeholder="First name"
          autoComplete="given-name"
          required
        />

        <FormField
          label="Middle name (optional)"
          name="middleName"
          value={form.middleName}
          onChange={update}
          placeholder="Middle name"
          autoComplete="additional-name"
        />

        <FormField
          label="Surname"
          name="surname"
          value={form.surname}
          onChange={update}
          placeholder={
            form.indigeneStatus === "indigene"
              ? "Select your compound"
              : "Surname"
          }
          autoComplete="family-name"
          options={
            form.indigeneStatus === "indigene"
              ? compounds
              : undefined
          }
          required
        />

        <FormField
          label="Date of birth"
          name="dateOfBirth"
          type="date"
          value={form.dateOfBirth}
          onChange={update}
          max={today}
          required
        />
      </div>

      <FormField
        label="Employment status"
        name="employmentStatus"
        value={form.employmentStatus}
        onChange={update}
        options={[
          { value: "employed", label: "Employed" },
          { value: "unemployed", label: "unemployed" },
        ]}
        required
      />

      {lookupsLoading && (
        <p className="text-xs text-slate-500">
          Loading family and compound options...
        </p>
      )}

      {form.indigeneStatus === "indigene" &&
        !lookupsLoading &&
        compounds.length === 0 && (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            The family and compound list could not be loaded.
            Please check your backend lookup data before
            registering as an indigene.
          </p>
        )}
    </>
  );
}
