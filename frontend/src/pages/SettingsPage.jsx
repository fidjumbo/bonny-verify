import { useState } from "react";
import { KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");
  return <div className="page-stack"><PageHeader eyebrow="ACCOUNT PREFERENCES" title="Settings" description="Manage your account and sign-in security." />
    <section className="content-card settings-card"><div className="settings-icon"><ShieldCheck size={22} /></div><div className="settings-copy"><h3>Account information</h3><p>Signed in as <strong>{user?.email || "your account"}</strong></p><p className="muted-note">To change your name or contact information, use My Profile.</p></div></section>
    <section className="content-card settings-card"><div className="settings-icon"><KeyRound size={22} /></div><div className="settings-copy"><h3>Password and security</h3><p>Keep your password private and use a strong password for your account.</p><p className="muted-note">Password change will be connected when the backend password-update endpoint is confirmed.</p></div></section>
    {message && <Notice type="info">{message}</Notice>}
    <section className="content-card settings-card settings-danger"><div className="settings-icon"><LogOut size={22} /></div><div className="settings-copy"><h3>Sign out</h3><p>Sign out from this device. You can sign in again at any time.</p></div><button className="btn btn-outline" onClick={() => { logout(); window.location.href = "/"; }}>Sign out</button></section>
  </div>;
}