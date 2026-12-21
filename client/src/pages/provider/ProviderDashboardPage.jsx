import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, CircleUserRound, Plus, UserRoundCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { api, getErrorMessage } from "../../services/api";

export const ProviderDashboardPage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const [profileResult, servicesResult] = await Promise.allSettled([
        api.get("/providers/profile/me"),
        api.get("/providers/services"),
      ]);
      if (profileResult.status === "fulfilled") setProfile(profileResult.value.data.profile);
      else if (profileResult.reason.response?.status !== 404) setError(getErrorMessage(profileResult.reason));
      if (servicesResult.status === "fulfilled") setServices(servicesResult.value.data.services);
      else setError((current) => current || getErrorMessage(servicesResult.reason));
      setLoading(false);
    };
    loadDashboard();
  }, []);

  return (
    <main className="page-shell py-12">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Provider workspace</p>
      <h1 className="mt-2 text-3xl font-extrabold text-ink">Welcome, {user?.name}</h1>
      <p className="mt-2 text-slate-600">Manage your profile and services from one place.</p>
      {error && <div className="mt-6"><ErrorMessage>{error}</ErrorMessage></div>}
      {loading ? <Loading /> : (
        <>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><CircleUserRound size={17} /> Profile status</div><p className="mt-4 text-xl font-bold text-ink">{profile?.isComplete ? "Complete" : "Needs attention"}</p><p className="mt-1 text-sm text-slate-500">{profile ? profile.displayName : "Create your business profile to get started."}</p><Link className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest" to="/provider/profile">{profile ? "Manage profile" : "Create profile"} <ArrowRight size={15} /></Link></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><BriefcaseBusiness size={17} /> Your services</div><p className="mt-4 text-xl font-bold text-ink">{services.length}</p><p className="mt-1 text-sm text-slate-500">Services in your provider account</p><Link className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest" to="/provider/services">Manage services <ArrowRight size={15} /></Link></div>
            <Link to="/provider/services/new" className="flex min-h-44 flex-col justify-between rounded-2xl bg-forest p-5 text-white hover:bg-ink"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Plus size={21} /></span><span><span className="block text-lg font-bold">Add a service</span><span className="mt-1 block text-sm text-white/75">Share what you offer locally.</span></span></Link>
          </div>
          <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold text-ink">Your latest services</h2><Link to="/provider/services" className="text-sm font-semibold text-forest">View all</Link></div>
            {services.length ? <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">{services.slice(0, 5).map((service) => <div key={service._id} className="flex items-center justify-between gap-4 p-4"><div><p className="font-semibold text-ink">{service.title}</p><p className="mt-1 text-xs text-slate-500">{service.category?.name} · {service.price}</p></div><Link to={`/provider/services/${service._id}/edit`} className="text-sm font-semibold text-forest">Edit</Link></div>)}</div> : <EmptyState title="No services listed">Add your first service after completing an active provider profile.</EmptyState>}
          </section>
        </>
      )}
    </main>
  );
};
