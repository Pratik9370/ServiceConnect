import { useEffect, useState } from "react";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { PageHeading } from "../../components/common/PageHeading";
import { Pagination } from "../../components/common/Pagination";
import { ServiceCard } from "../../components/services/ServiceCard";

export const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ services: [], pagination: null });
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const page = Number(searchParams.get("page") || 1);
  const category = searchParams.get("category") || "";

  useEffect(() => {
    api.get("/categories")
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const loadServices = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/services", {
          params: {
            page,
            limit: 9,
            ...(category ? { category } : {}),
            ...(searchParams.get("search") ? { search: searchParams.get("search") } : {}),
            ...(searchParams.get("location") ? { location: searchParams.get("location") } : {}),
          },
        });
        setResult(data);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, [page, category, searchParams]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    updateParams({ search: search.trim(), location: location.trim(), page: "" });
  };

  return (
    <main className="page-shell py-12">
      <PageHeading eyebrow="Explore" title="Services near you" description="Discover local professionals and services, then connect directly with the provider." />
      <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row">
        <form onSubmit={submitSearch} className="flex min-w-0 flex-1 flex-col gap-2 px-2 sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 w-full border-0 py-2 text-sm outline-none" placeholder="Search service title or description" aria-label="Search services" />
          </label>
          <label className="flex min-w-0 flex-1 items-center gap-2 border-t border-slate-100 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
            <MapPin size={18} className="shrink-0 text-slate-400" />
            <input value={location} onChange={(event) => setLocation(event.target.value)} className="min-w-0 w-full border-0 py-2 text-sm outline-none" placeholder="City or area" aria-label="Filter services by city or area" />
            {location && <button type="button" onClick={() => { setLocation(""); updateParams({ location: "", page: "" }); }} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Clear location"><X size={16} /></button>}
          </label>
          <button className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white">Search</button>
        </form>
        <label className="flex items-center gap-2 border-t border-slate-100 px-2 pt-3 text-sm text-slate-500 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <SlidersHorizontal size={16} />
          <select className="max-w-56 border-0 bg-white py-2 text-sm text-ink outline-none" value={category} onChange={(event) => updateParams({ category: event.target.value, page: "" })}>
            <option value="">All categories</option>
            {categories.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}
          </select>
        </label>
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading /> : result.services.length ? (
        <>
          <p className="mb-4 text-sm text-slate-500">{result.pagination?.total || result.services.length} services found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.services.map((service) => <ServiceCard key={service._id} service={service} />)}</div>
          <Pagination currentPage={result.pagination?.page || page} pages={result.pagination?.pages} onChange={(newPage) => updateParams({ page: String(newPage) })} />
        </>
      ) : !error && <EmptyState title="No services found">Try a different search or category.</EmptyState>}
    </main>
  );
};
