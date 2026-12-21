import { useEffect, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { PageHeading } from "../../components/common/PageHeading";
import { Pagination } from "../../components/common/Pagination";
import { ProviderCard } from "../../components/providers/ProviderCard";

export const ProvidersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [result, setResult] = useState({ providers: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    const loadProviders = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/providers", {
          params: {
            page,
            limit: 9,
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
    loadProviders();
  }, [page, searchParams]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    setSearchParams(next);
  };

  return (
    <main className="page-shell py-12">
      <PageHeading eyebrow="Meet the people behind the work" title="Local service providers" description="Find complete provider profiles, learn about their experience, and contact them directly." />
      <form onSubmit={(event) => { event.preventDefault(); updateParams({ search: search.trim(), location: location.trim(), page: "" }); }} className="mb-7 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:max-w-3xl sm:flex-row">
        <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
          <Search size={18} className="shrink-0 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 border-0 py-2 text-sm outline-none" placeholder="Search by provider name" aria-label="Search provider names" />
        </label>
        <label className="flex min-w-0 flex-1 items-center gap-3 border-t border-slate-100 px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
          <MapPin size={18} className="shrink-0 text-slate-400" />
          <input value={location} onChange={(event) => setLocation(event.target.value)} className="min-w-0 flex-1 border-0 py-2 text-sm outline-none" placeholder="City or area" aria-label="Filter by city or area" />
          {location && <button type="button" onClick={() => { setLocation(""); updateParams({ location: "", page: "" }); }} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Clear location"><X size={16} /></button>}
        </label>
        <button className="rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white">Search</button>
      </form>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading /> : result.providers.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.providers.map((provider) => <ProviderCard key={provider._id} provider={provider} />)}</div>
          <Pagination currentPage={result.pagination?.page || page} pages={result.pagination?.pages} onChange={(newPage) => updateParams({ page: String(newPage) })} />
        </>
      ) : !error && <EmptyState title="No providers found">Try another name, or check back as providers join.</EmptyState>}
    </main>
  );
};
