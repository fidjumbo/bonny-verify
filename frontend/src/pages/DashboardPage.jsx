import { Link } from "react-router-dom";
import { ArrowRight, BookOpenText, BriefcaseBusiness, CalendarDays, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";

const shortcuts = [
  { to: "/jobs", icon: BriefcaseBusiness, title: "Find a job", text: "Browse job openings and track your applications.", tone: "red" },
  { to: "/opportunities", icon: CalendarDays, title: "Explore opportunities", text: "Discover scholarships, grants and programmes.", tone: "gold" },
  { to: "/books", icon: BookOpenText, title: "Explore Ibani & history", text: "Read and share local language and history books.", tone: "green" }
];

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = (user?.name || user?.fullName || "there").split(" ")[0];
  return (
    <div className="page-stack">
      <PageHeader eyebrow="YOUR COMMUNITY SPACE" title={`Good morning, ${firstName}.`} description="Here are a few ways to make the most of Bonny Verify." />
      <section className="welcome-banner"><div className="welcome-copy"><span className="welcome-pill"><Sparkles size={14} /> YOUR BONNY, YOUR FUTURE</span><h2>Small steps can open<br />new doors.</h2><p>Discover useful opportunities, connect with work and help keep our heritage alive.</p><Link className="btn btn-white" to="/jobs">Explore jobs <ArrowRight size={17} /></Link></div><div className="welcome-art"><div className="welcome-art-circle"><ShieldCheck size={72} strokeWidth={1.2} /></div><div className="welcome-art-badge"><Clock3 size={16} /> Keep moving forward</div></div></section>
      <div className="section-title-row"><div><h2>Explore Bonny Verify</h2><p>Start with what matters to you.</p></div></div>
      <div className="shortcut-grid">{shortcuts.map(({ to, icon: Icon, title, text, tone }) => <Link to={to} className="shortcut-card" key={to}><span className={`shortcut-icon ${tone}`}><Icon size={22} /></span><h3>{title}</h3><p>{text}</p><span className="shortcut-link">Open section <ArrowRight size={16} /></span></Link>)}</div>
      <section className="info-panel"><span className="info-panel-icon"><ShieldCheck size={21} /></span><div><h3>Help build a stronger community</h3><p>Keep your profile accurate so the information you share and opportunities you apply for are easier to manage.</p></div><Link to="/profile" className="text-link">Review profile <ArrowRight size={16} /></Link></section>
    </div>
  );
}