import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, UserRound } from "lucide-react";
import { userApi, unwrapData, getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Field from "../components/Field.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["profile"], queryFn: () => userApi.profile(), initialData: user ? { data: { data: user } } : undefined });
  const [form, setForm] = useState({ name: "", phone: "", indigeneStatus: "unknown", compound: "", bio: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const data = unwrapData(query.data)?.user || unwrapData(query.data) || user;
  useEffect(() => {
    if (data) setForm({ name: data.name || data.fullName || "", phone: data.phone || "", indigeneStatus: data.indigeneStatus || "unknown", compound: data.compound?.name || data.compound || "", bio: data.bio || "" });
  }, [data]);
  const lookups = useQuery({ queryKey: ["lookups"], queryFn: async () => unwrapData(await userApi.lookups()) });
  const compounds = (lookups.data?.compounds || []).map((x) => typeof x === "string" ? x : x.name).filter(Boolean);
  const mutation = useMutation({ mutationFn: () => userApi.updateProfile(form), onSuccess: async () => { setError(""); setMessage("Profile updated successfully."); await refreshUser().catch(() => {}); client.invalidateQueries({ queryKey: ["profile"] }); }, onError: (err) => { setMessage(""); setError(getErrorMessage(err, "Unable to update profile.")); } });
  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  if (query.isLoading) return <Loading label="Loading your profile..." />;
  return <div className="page-stack"><PageHeader eyebrow="YOUR DETAILS" title="My profile" description="Keep your information up to date for a better experience." />{message && <Notice type="success">{message}</Notice>}{error && <Notice type="error">{error}</Notice>}
    <form className="content-card form-card form-stack" onSubmit={(e) => { e.preventDefault(); setMessage(""); setError(""); mutation.mutate(); }}><div className="profile-card-heading"><span className="profile-avatar-large"><UserRound size={28} /></span><div><h2>Personal information</h2><p>{data?.email || user?.email || ""}</p></div></div>
      <Field label="Full name" name="name" value={form.name} onChange={update} required />
      <Field label="Phone number" type="tel" name="phone" value={form.phone} onChange={update} placeholder="Your contact number" />
      <Field label="Indigene status" as="select" name="indigeneStatus" value={form.indigeneStatus} onChange={update} options={[{ value: "unknown", label: "Not specified" }, { value: "yes", label: "Bonny indigene" }, { value: "no", label: "Non-indigene" }]} />
      {form.indigeneStatus === "yes" && compounds.length > 0 && <Field label="Family / compound" as="select" name="compound" value={form.compound} onChange={update} options={compounds} />}
      <Field label="About me (optional)" as="textarea" name="bio" value={form.bio} onChange={update} placeholder="A little about yourself..." />
      <div className="form-actions"><button className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : <>Save changes <CheckCircle2 size={17} /></>}</button></div>
    </form>
  </div>;
}