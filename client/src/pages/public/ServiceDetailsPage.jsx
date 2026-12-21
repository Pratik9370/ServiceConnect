import { useEffect, useState } from "react";
import { ArrowLeft, BadgeDollarSign, MessageCircle, Phone } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { ErrorMessage, Loading } from "../../components/common/Feedback";

const phoneLink = (phone) => phone?.replace(/[^\d+]/g, "") || "";

export const ServiceDetailsPage = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const { data } = await api.get(`/services/${id}`);
        setService(data.service);
        if (data.service.provider?._id) {
          const providerResponse = await api.get(`/providers/${data.service.provider._id}`);
          setProvider(providerResponse.data.provider);
        }
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  if (loading) return <main className="page-shell"><Loading label="Loading service..." /></main>;
  if (error || !service) return <main className="page-shell py-12"><ErrorMessage>{error || "Service not found."}</ErrorMessage></main>;

  const phone = provider?.phone;
  const whatsapp = provider?.whatsappPhone || phone;

  return (
    <main className="page-shell py-12">
      <Link to="/services" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-forest"><ArrowLeft size={16} /> Back to services</Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
          <span className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-forest">{service.category?.name || "Service"}</span>
          <h1 className="mt-5 text-3xl font-extrabold text-ink sm:text-4xl">{service.title}</h1>
          <div className="mt-5 flex items-center gap-2 text-lg font-bold text-forest"><BadgeDollarSign size={21} />{service.priceType === "startingFrom" ? "Starting from " : ""}{service.price}</div>
          <h2 className="mt-9 text-lg font-bold text-ink">About this service</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{service.description}</p>
          {provider && <div className="mt-10 border-t border-slate-100 pt-7"><h2 className="text-lg font-bold text-ink">Provided by</h2><Link to={`/providers/${provider.provider?.id}`} className="mt-2 inline-block font-semibold text-forest">{provider.displayName}</Link><p className="mt-1 text-sm text-slate-600">{provider.headline}</p></div>}
        </article>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Contact the provider</p>
          <h2 className="mt-2 text-xl font-bold text-ink">{provider?.displayName || service.provider?.name || "Provider"}</h2>
          {provider?.location && <p className="mt-2 text-sm text-slate-500">{provider.location.area}, {provider.location.city}</p>}
          {phone ? <a href={`tel:${phoneLink(phone)}`} className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white hover:bg-ink"><Phone size={17} /> Call provider</a> : <p className="mt-5 text-sm text-slate-500">Phone contact is not listed.</p>}
          {whatsapp && <a href={`https://wa.me/${phoneLink(whatsapp).replace("+", "")}`} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-forest px-4 py-3 text-sm font-bold text-forest hover:bg-leaf"><MessageCircle size={17} /> WhatsApp</a>}
        </aside>
      </div>
    </main>
  );
};
