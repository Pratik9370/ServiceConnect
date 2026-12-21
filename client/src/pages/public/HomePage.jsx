import { useEffect, useState } from "react";
import { ArrowRight, Check, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { ErrorMessage, Loading, EmptyState } from "../../components/common/Feedback";
import { ServiceCard } from "../../components/services/ServiceCard";

export const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [categoryResponse, serviceResponse] = await Promise.all([
          api.get("/categories"),
          api.get("/services", { params: { page: 1, limit: 3 } }),
        ]);
        setCategories(categoryResponse.data.categories);
        setServices(serviceResponse.data.services);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadHome();
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/services?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <main>
      <section className="overflow-hidden bg-cream">
        <div className="page-shell grid items-center gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest">
              <Sparkles size={14} /> Your neighborhood, more capable
            </p>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Great local help is <span className="text-forest">closer than you think.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
              Discover skilled service providers around you and connect directly. No middle steps—just the right help for the job.
            </p>
            <form onSubmit={submitSearch} className="mt-8 flex max-w-xl gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-soft">
              <Search className="ml-2 mt-3 shrink-0 text-slate-400" size={19} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-400" placeholder="What service are you looking for?" aria-label="Search services" />
              <button className="rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-ink">Search</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
              {["Browse local providers", "Contact directly", "No booking fees"].map((item) => (
                <span key={item} className="flex items-center gap-1.5"><Check size={14} className="text-forest" /> {item}</span>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-[2rem] bg-leaf p-5 sm:p-8">
              <div className="rounded-3xl bg-white p-6 shadow-soft sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-forest">Made for local discovery</span>
                  <ShieldCheck className="text-forest" size={21} />
                </div>
                <h2 className="mt-8 text-2xl font-bold leading-snug text-ink">Find the right person for your next project.</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">Explore services, compare provider profiles, then get in touch by phone or WhatsApp.</p>
                <div className="mt-7 space-y-3">
                  {["Clear profiles and experience", "Services from nearby providers", "Direct contact, your way"].map((item, index) => (
                    <div className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-medium text-slate-700" key={item}>
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-xs font-bold text-forest">{index + 1}</span>{item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-2 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft sm:-left-8">
              <p className="text-xs text-slate-500">A better way to find</p>
              <p className="font-bold text-ink">your local expert</p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Explore</p><h2 className="mt-2 text-2xl font-extrabold text-ink">Browse by category</h2></div>
          <Link to="/categories" className="hidden items-center gap-1 text-sm font-semibold text-forest sm:flex">All categories <ArrowRight size={16} /></Link>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {loading ? <Loading /> : categories.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.slice(0, 8).map((category, index) => (
              <Link key={category._id} to={`/services?category=${category._id}`} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-forest/30 hover:shadow-soft">
                <span className={`grid h-10 w-10 place-items-center rounded-xl text-sm font-bold ${index % 2 ? "bg-cream text-forest" : "bg-leaf text-forest"}`}>{category.name.charAt(0)}</span>
                <p className="mt-4 font-semibold text-ink group-hover:text-forest">{category.name}</p>
                {category.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{category.description}</p>}
              </Link>
            ))}
          </div>
        ) : !error && <EmptyState title="No categories yet">Categories will appear here when available.</EmptyState>}
        <Link to="/categories" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest sm:hidden">All categories <ArrowRight size={16} /></Link>
      </section>

      <section className="bg-white py-16">
        <div className="page-shell">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Discover local work</p><h2 className="mt-2 text-2xl font-extrabold text-ink">Recently listed services</h2></div>
            <Link to="/services" className="hidden items-center gap-1 text-sm font-semibold text-forest sm:flex">Explore services <ArrowRight size={16} /></Link>
          </div>
          {loading ? <Loading /> : services.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map((service) => <ServiceCard key={service._id} service={service} />)}</div> : !error && <EmptyState title="No services to show yet">Check back as local providers add their services.</EmptyState>}
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="grid gap-10 rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 md:grid-cols-[1fr_auto] md:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">For local professionals</p><h2 className="mt-3 text-2xl font-extrabold">Put your skills on the map.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Create a profile, list your services, and help people in your community find you.</p></div>
          <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-ink hover:bg-leaf">Join as a provider <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
};
