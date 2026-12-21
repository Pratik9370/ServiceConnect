import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";

export const ProviderServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadServices = async () => {
    try {
      const { data } = await api.get("/providers/services");
      setServices(data.services);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadServices(); }, []);

  const deleteService = async (service) => {
    if (!window.confirm(`Delete "${service.title}"? This cannot be undone.`)) return;
    setError("");
    setSuccess("");
    try {
      const { data } = await api.delete(`/providers/services/${service._id}`);
      setServices((current) => current.filter((item) => item._id !== service._id));
      setSuccess(data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <main className="page-shell py-12">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Provider workspace</p><h1 className="mt-2 text-3xl font-extrabold text-ink">Manage your services</h1></div><Link to="/provider/services/new" className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white"><Plus size={17} /> Add service</Link></div>
      {error && <div className="mt-6"><ErrorMessage>{error}</ErrorMessage></div>}
      {success && <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p>}
      {loading ? <Loading /> : services.length ? <div className="mt-7 space-y-3">{services.map((service) => <article key={service._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><span className="text-xs font-semibold text-forest">{service.category?.name}</span><h2 className="mt-1 text-lg font-bold text-ink">{service.title}</h2><p className="mt-1 line-clamp-2 text-sm text-slate-600">{service.description}</p><p className="mt-2 text-sm font-semibold text-ink">{service.priceType === "startingFrom" ? "From " : ""}{service.price}</p></div><div className="flex gap-2"><Link to={`/provider/services/${service._id}/edit`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600"><Edit3 size={15} /> Edit</Link><button onClick={() => deleteService(service)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700"><Trash2 size={15} /> Delete</button></div></article>)}</div> : <div className="mt-7"><EmptyState title="You have no services yet">Complete your provider profile before creating your first service.</EmptyState></div>}
    </main>
  );
};
