import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorMessage, Loading } from "../../components/common/Feedback";
import { api, getErrorMessage } from "../../services/api";

const emptyProfile = {
  displayName: "", slug: "", headline: "", bio: "", categoryIds: [],
  services: [], experienceYears: "", location: { city: "", area: "" },
  phone: "", whatsappPhone: "", portfolio: [],
};

export const ProviderProfilePage = () => {
  const [profile, setProfile] = useState(emptyProfile);
  const [categories, setCategories] = useState([]);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [categoryResponse, profileResponse] = await Promise.all([
          api.get("/categories"),
          api.get("/providers/profile/me"),
        ]);
        setCategories(categoryResponse.data.categories);
        const data = profileResponse.data.profile;
        setProfile({
          ...emptyProfile,
          ...data,
          categoryIds: data.categoryIds.map((category) => typeof category === "string" ? category : category._id),
          experienceYears: data.experienceYears ?? "",
          location: { city: data.location?.city || "", area: data.location?.area || "" },
        });
        setExists(true);
      } catch (requestError) {
        if (requestError.response?.status === 404) {
          try {
            const { data } = await api.get("/categories");
            setCategories(data.categories);
          } catch (categoryError) {
            setError(getErrorMessage(categoryError));
          }
        } else setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const toggleCategory = (id) => update("categoryIds", profile.categoryIds.includes(id) ? profile.categoryIds.filter((item) => item !== id) : [...profile.categoryIds, id]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    const body = {
      ...profile,
      experienceYears: profile.experienceYears === "" ? undefined : Number(profile.experienceYears),
      services: Array.isArray(profile.services) ? profile.services : [],
      portfolio: Array.isArray(profile.portfolio) ? profile.portfolio : [],
    };
    try {
      const { data } = exists
        ? await api.put("/providers/profile", body)
        : await api.post("/providers/profile", body);
      setExists(true);
      setProfile((current) => ({ ...current, ...data.profile, categoryIds: data.profile.categoryIds.map((category) => typeof category === "string" ? category : category._id) }));
      setSuccess(data.message);
      if (!data.profile.isComplete) setSuccess(`${data.message} Complete all required details before adding services.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="page-shell"><Loading /></main>;

  return (
    <main className="page-shell max-w-4xl py-12">
      <h1 className="text-3xl font-extrabold text-ink">{exists ? "Manage your profile" : "Create your provider profile"}</h1>
      <p className="mt-2 text-sm text-slate-600">Fields marked required are used by the backend to determine profile completeness.</p>
      <form className="mt-7 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" onSubmit={submit}>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {[["displayName", "Business display name"], ["slug", "Profile slug"], ["headline", "Headline"], ["phone", "Phone number"], ["whatsappPhone", "WhatsApp number (optional)"]].map(([key, label]) => (
            <label key={key} className="text-sm font-medium text-slate-700">{label}<input className="form-input" required={["displayName", "slug", "headline", "phone"].includes(key)} value={profile[key] || ""} onChange={(event) => update(key, event.target.value)} /></label>
          ))}
          <label className="text-sm font-medium text-slate-700">Years of experience (optional)<input className="form-input" type="number" min="0" value={profile.experienceYears} onChange={(event) => update("experienceYears", event.target.value)} /></label>
          <label className="text-sm font-medium text-slate-700">City<input className="form-input" required value={profile.location.city} onChange={(event) => update("location", { ...profile.location, city: event.target.value })} /></label>
          <label className="text-sm font-medium text-slate-700">Area<input className="form-input" required value={profile.location.area} onChange={(event) => update("location", { ...profile.location, area: event.target.value })} /></label>
        </div>
        <label className="block text-sm font-medium text-slate-700">About your work<textarea className="form-input min-h-32" required value={profile.bio} onChange={(event) => update("bio", event.target.value)} /></label>
        <div><p className="text-sm font-medium text-slate-700">Categories (choose at least one)</p><div className="mt-3 flex flex-wrap gap-2">{categories.map((category) => <button type="button" key={category._id} onClick={() => toggleCategory(category._id)} className={`rounded-full border px-3 py-2 text-sm ${profile.categoryIds.includes(category._id) ? "border-forest bg-leaf text-forest" : "border-slate-200 text-slate-600"}`}>{category.name}</button>)}</div>{categories.length === 0 && <p className="mt-2 text-sm text-slate-500">No active categories are available.</p>}</div>
        <label className="block text-sm font-medium text-slate-700">Services you provide (comma separated)<input className="form-input" value={(profile.services || []).join(", ")} onChange={(event) => update("services", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))} /></label>
        <label className="block text-sm font-medium text-slate-700">Portfolio image URLs (one per line)<textarea className="form-input min-h-24" value={(profile.portfolio || []).map((item) => `${item.imageUrl}${item.caption ? ` | ${item.caption}` : ""}`).join("\n")} onChange={(event) => update("portfolio", event.target.value.split("\n").filter((line) => line.trim()).map((line) => { const [imageUrl, ...caption] = line.split("|"); return { imageUrl: imageUrl.trim(), ...(caption.length ? { caption: caption.join("|").trim() } : {}) }; }))} /></label>
        <div className="flex flex-wrap gap-3"><button disabled={submitting} className="rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{submitting ? "Saving..." : exists ? "Save profile" : "Create profile"}</button><button type="button" onClick={() => navigate("/provider/dashboard")} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Cancel</button></div>
      </form>
    </main>
  );
};
