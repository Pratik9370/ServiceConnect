import { useEffect, useState } from "react";
import { Check, Edit3, Plus, ToggleLeft, X } from "lucide-react";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";

const blankCategory = { name: "", description: "", sortOrder: 0 };

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blankCategory);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = async () => {
    setError("");
    try {
      const { data } = await api.get("/categories");
      setCategories(data.categories);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const resetForm = () => {
    setForm(blankCategory);
    setEditingId("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const body = { ...form, sortOrder: Number(form.sortOrder) };
      const { data } = editingId
        ? await api.put(`/admin/categories/${editingId}`, body)
        : await api.post("/admin/categories", body);
      setSuccess(data.message);
      resetForm();
      await loadCategories();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (category) => {
    setEditingId(category._id);
    setForm({ name: category.name, description: category.description || "", sortOrder: category.sortOrder || 0 });
    setSuccess("");
  };

  const toggleStatus = async (category) => {
    setError("");
    setSuccess("");
    try {
      const { data } = await api.patch(`/admin/categories/${category._id}/status`, { isActive: !category.isActive });
      setSuccess(data.message);
      setCategories((current) =>
        current.map((item) => item._id === data.category._id ? data.category : item),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <main className="page-shell py-12">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Administration</p>
      <h1 className="mt-2 text-3xl font-extrabold text-ink">Manage categories</h1>
      <p className="mt-2 text-sm text-slate-600">New categories are active by default. Slugs are generated from each category name.</p>
      {error && <div className="mt-6"><ErrorMessage>{error}</ErrorMessage></div>}
      {success && <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p>}
      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <h2 className="mb-4 text-lg font-bold text-ink">Categories</h2>
          {loading ? <Loading /> : categories.length ? <div className="space-y-3">{categories.map((category) => <article key={category._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><h3 className="font-bold text-ink">{category.name}</h3><p className="mt-1 text-xs text-slate-500">{category.slug}{category.description ? ` · ${category.description}` : ""}</p><span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${category.isActive ? "bg-leaf text-forest" : "bg-slate-100 text-slate-600"}`}>{category.isActive ? "Active" : "Inactive"}</span></div><div className="flex gap-2"><button onClick={() => startEditing(category)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600"><Edit3 size={15} /> Edit</button><button onClick={() => toggleStatus(category)} className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold ${category.isActive ? "border-amber-200 text-amber-800" : "border-forest/20 text-forest"}`}><ToggleLeft size={16} /> {category.isActive ? "Deactivate" : "Activate"}</button></div></article>)}</div> : <EmptyState title="No active categories">Create a category using the form.</EmptyState>}
          <p className="mt-4 text-xs leading-5 text-slate-500">The backend lists active categories only. Previously inactive categories are not discoverable after reload through the available API.</p>
        </section>
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-bold text-ink">{editingId ? "Edit category" : "Add a category"}</h2>{editingId && <button onClick={resetForm} aria-label="Cancel editing" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button>}</div>
          <form onSubmit={submit} className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-slate-700">Name<input className="form-input" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className="block text-sm font-medium text-slate-700">Description (optional)<textarea className="form-input min-h-24" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <label className="block text-sm font-medium text-slate-700">Sort order<input className="form-input" type="number" min="0" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} /></label>
            <button disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{submitting ? "Saving..." : editingId ? <><Check size={16} /> Save changes</> : <><Plus size={16} /> Create category</>}</button>
          </form>
        </section>
      </div>
    </main>
  );
};
