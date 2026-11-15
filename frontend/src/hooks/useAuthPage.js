
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { userApi, getErrorMessage, unwrapData } from "../api.js";

export default function useAuthPage(mode = "login") {
  const isRegister = mode === "register";

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const passwordResetSuccess = location.state?.passwordResetSuccess;

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    surname: "",
    dateOfBirth: "",
    employmentStatus: "",
    email: "",
    password: "",
    confirmPassword: "",
    indigeneStatus: "",
    compound: "",
  });

  const [lookups, setLookups] = useState({ compounds: [] });
  const [lookupsLoading, setLookupsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requiresVerification, setRequiresVerification] = useState(true);

  useEffect(() => {
  setError("");
  setSuccess("");
}, [mode]);

  useEffect(() => {
    if (!isRegister) return;

    let cancelled = false;

    async function loadLookups() {
      setLookupsLoading(true);

      try {
        const response = await userApi.lookups();
        const data = unwrapData(response) || {};

        if (!cancelled) {
          setLookups({
            compounds: data.compounds || data.lookups?.compounds || [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "We couldn't load the family and compound list. Please try again.",
            ),
          );
        }
      } finally {
        if (!cancelled) setLookupsLoading(false);
      }
    }

    loadLookups();

    return () => {
      cancelled = true;
    };
  }, [isRegister]);

  function update(event) {
    const { name, value } = event.target;

    setForm((current) => {
      if (name === "indigeneStatus") {
        return {
          ...current,
          indigeneStatus: value,
          surname: value === "indigene" ? current.surname : "",
          compound: "",
        };
      }

      if (name === "surname" && current.indigeneStatus === "indigene") {
        return { ...current, surname: value, compound: value };
      }

      return { ...current, [name]: value };
    });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isRegister) {
      if (!form.indigeneStatus) {
        setError("Please indicate whether you are an indigene of Bonny.");
        return;
      }

      if (!form.surname.trim()) {
        setError(
          form.indigeneStatus === "indigene"
            ? "Please select your compound as your surname."
            : "Please enter your surname.",
        );
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }

      if (form.password.length < 10) {
        setError("Your password must contain at least 10 characters.");
        return;
      }

      if (form.indigeneStatus === "indigene" && !form.compound) {
        setError("Please select your family or compound.");
        return;
      }

      if (!form.dateOfBirth) {
        setError("Please enter your date of birth.");
        return;
      }

      if (new Date(form.dateOfBirth) >= new Date()) {
        setError("Please enter a valid date of birth.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isRegister) {
        const payload = {
          firstName: form.firstName.trim(),
          middleName: form.middleName.trim(),
          surname: form.surname.trim(),
          dateOfBirth: form.dateOfBirth,
          employmentStatus: form.employmentStatus,
          email: form.email.trim().toLowerCase(),
          password: form.password,
          indigeneStatus: form.indigeneStatus,
          ...(form.indigeneStatus === "indigene"
            ? { compound: form.compound }
            : {}),
        };

        const result = await register(payload);

        if (!result.ok) {
          setError(result.message || "Unable to create your account.");
        } else {
          setSuccess(result.message);
          setRequiresVerification(result.requiresVerification);
        }
      } else {
        const result = await login({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });

        if (result.ok) {
          navigate(location.state?.from || "/dashboard", {
            replace: true,
          });
        } else {
          setError(result.message || "Unable to sign in.");
        }
      }
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          isRegister ? "Unable to create your account." : "Unable to sign in.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  const compounds = (lookups.compounds || [])
    .map((item) => (typeof item === "string" ? item : item.name))
    .filter(Boolean);

  const today = new Date().toISOString().split("T")[0];

  return {
    isRegister,
    passwordResetSuccess,
    form,
    compounds,
    lookupsLoading,
    loading,
    error,
    success,
    requiresVerification,
    update,
    submit,
    today,
  };
}
