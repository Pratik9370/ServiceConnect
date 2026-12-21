import { useEffect, useState } from "react";
import { ArrowLeft, BriefcaseBusiness, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { ServiceCard } from "../../components/services/ServiceCard";

const phoneLink = (phone) => phone?.replace(/[^\d+]/g, "") || "";

export const ProviderDetailsPage = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/providers/${id}`)
      .then(({ data }) => setResult(data))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="page-shell"><Loading label="Loading provider..." /></main>;
  if (error || !result) return <main className="page-shell py-12"><ErrorMessage>{error || "Provider not found."}</ErrorMessage></main>;

  const { provider, services } = result;
  const phone = phoneLink(provider.phone);
  const whatsapp = phoneLink(provider.whatsappPhone || provider.phone).replace("+", "");

  return (
    <main className="page-shell py-12">
      <Link to="/providers" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-forest"><ArrowLeft size={16} /> All providers</Link>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
        <div className="grid gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-leaf text-xl font-bold text-forest">{provider.displayName?.charAt(0)?.toUpperCase()}</span>
            <h1 className="mt-5 text-3xl font-extrabold text-ink">{provider.displayName}</h1>
            <p className="mt-2 text-lg font-medium text-forest">{provider.headline}</p>
            {provider.location && <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><MapPin size={16} />{provider.location.area}, {provider.location.city}</p>}
            <p className="mt-6 max-w-3xl whitespace-pre-line text-sm leading-7 text-slate-600">{provider.bio}</p>
            {provider.experienceYears !== undefined && <p className="mt-4 text-sm text-slate-600">{provider.experienceYears} years of experience</p>}
          </div>
          <div className="flex flex-row gap-2 md:flex-col">
            {phone && <a href={`tel:${phone}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white"><Phone size={17} /> Call</a>}
            {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest px-4 py-3 text-sm font-bold text-forest"><MessageCircle size={17} /> WhatsApp</a>}
          </div>
        </div>
        {provider.categoryIds?.length > 0 && <div className="mt-7 flex flex-wrap gap-2">{provider.categoryIds.map((category) => <span className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-forest" key={category._id}>{category.name}</span>)}</div>}
        {provider.portfolio?.length > 0 && <div className="mt-8"><h2 className="mb-3 font-bold text-ink">Portfolio</h2><div className="grid gap-3 sm:grid-cols-3">{provider.portfolio.map((item, index) => <a key={`${item.imageUrl}-${index}`} href={item.imageUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl border border-slate-200"><img src={item.imageUrl} alt={item.caption || "Provider portfolio"} className="h-40 w-full object-cover" />{item.caption && <p className="p-3 text-xs text-slate-600">{item.caption}</p>}</a>)}</div></div>}
      </section>
      <section className="mt-12">
        <div className="mb-5 flex items-center gap-2"><BriefcaseBusiness size={19} className="text-forest" /><h2 className="text-2xl font-extrabold text-ink">Services from {provider.displayName}</h2></div>
        {services.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.map((service) => <ServiceCard key={service._id} service={service} />)}</div> : <EmptyState title="No listed services">This provider has not listed any available services yet.</EmptyState>}
      </section>
    </main>
  );
};
