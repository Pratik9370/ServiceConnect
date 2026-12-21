import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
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
    updateParams({ search: search.trim(), page: "" });
  };

  return (
    <main className="page-shell py-12">
      <PageHeading eyebrow="Explore" title="Services near you" description="Discover local professionals and services, then connect directly with the provider." />
      <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row">
        <form onSubmit={submitSearch} className="flex flex-1 items-center gap-2 px-2">
          <Search size={18} className="text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full border-0 py-2 text-sm outline-none" placeholder="Search service title or description" />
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
