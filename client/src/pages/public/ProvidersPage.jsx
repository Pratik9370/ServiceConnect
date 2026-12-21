import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { PageHeading } from "../../components/common/PageHeading";
import { Pagination } from "../../components/common/Pagination";
import { ProviderCard } from "../../components/providers/ProviderCard";

export const ProvidersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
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
          params: { page, limit: 9, ...(searchParams.get("search") ? { search: searchParams.get("search") } : {}) },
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
      <form onSubmit={(event) => { event.preventDefault(); updateParams({ search: search.trim(), page: "" }); }} className="mb-7 flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 pl-4">
        <Search size={18} className="text-slate-400" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 border-0 py-2 text-sm outline-none" placeholder="Search by provider name" />
        <button className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white">Search</button>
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
