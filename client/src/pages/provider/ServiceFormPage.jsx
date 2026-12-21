import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api, getErrorMessage } from "../../services/api";
import { ErrorMessage, Loading } from "../../components/common/Feedback";

const blankService = { title: "", description: "", category: "", price: "", priceType: "fixed" };

export const ServiceFormPage = ({ edit = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(blankService);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(edit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const categoryResponse = await api.get("/categories");
        setCategories(categoryResponse.data.categories);
        if (edit) {
          const { data } = await api.get(`/providers/services/${id}`);
          setService({
            title: data.service.title,
            description: data.service.description,
            category: typeof data.service.category === "string" ? data.service.category : data.service.category?._id,
            price: data.service.price,
            priceType: data.service.priceType,
          });
        }
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [edit, id]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const body = { ...service, price: Number(service.price) };
    try {
      if (edit) await api.put(`/providers/services/${id}`, body);
      else await api.post("/providers/services", body);
      navigate("/provider/services", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="page-shell"><Loading /></main>;
  return (
    <main className="page-shell max-w-3xl py-12">
      <Link to="/provider/services" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16} /> Back to services</Link>
      <h1 className="text-3xl font-extrabold text-ink">{edit ? "Edit service" : "Add a service"}</h1>
      <p className="mt-2 text-sm text-slate-600">Services can be added after your provider profile is complete and active.</p>
      <form className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" onSubmit={submit}>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <label className="block text-sm font-medium text-slate-700">Service title<input className="form-input" required value={service.title} onChange={(event) => setService({ ...service, title: event.target.value })} /></label>
        <label className="block text-sm font-medium text-slate-700">Description<textarea className="form-input min-h-36" required value={service.description} onChange={(event) => setService({ ...service, description: event.target.value })} /></label>
        <label className="block text-sm font-medium text-slate-700">Category<select className="form-input" required value={service.category} onChange={(event) => setService({ ...service, category: event.target.value })}><option value="">Choose an active category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-slate-700">Price<input className="form-input" required min="0" step="any" type="number" value={service.price} onChange={(event) => setService({ ...service, price: event.target.value })} /></label><label className="block text-sm font-medium text-slate-700">Price type<select className="form-input" value={service.priceType} onChange={(event) => setService({ ...service, priceType: event.target.value })}><option value="fixed">Fixed</option><option value="startingFrom">Starting from</option></select></label></div>
        <button disabled={submitting || (!edit && !categories.length)} className="rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{submitting ? "Saving..." : edit ? "Save changes" : "Create service"}</button>
        {!categories.length && <p className="text-sm text-slate-500">There are no active categories available, so a service cannot be created.</p>}
      </form>
    </main>
  );
};
