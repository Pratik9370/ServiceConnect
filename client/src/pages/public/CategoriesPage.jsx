import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { api, getErrorMessage } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../../components/common/Feedback";
import { PageHeading } from "../../components/common/PageHeading";

export const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories")
      .then(({ data }) => setCategories(data.categories))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-shell py-12">
      <PageHeading eyebrow="Find your category" title="Explore local services" description="Browse available categories and see the services local providers offer." />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading /> : categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link key={category._id} to={`/services?category=${category._id}`} className="group flex min-h-40 flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-forest/30 hover:shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf font-bold text-forest">{category.name.charAt(0)}</span>
                <ArrowUpRight size={18} className="text-slate-400 group-hover:text-forest" />
              </div>
              <h2 className="mt-5 font-bold text-ink group-hover:text-forest">{category.name}</h2>
              {category.description && <p className="mt-1 text-sm leading-6 text-slate-500">{category.description}</p>}
            </Link>
          ))}
        </div>
      ) : !error && <EmptyState title="No active categories">Categories will show here when they are available.</EmptyState>}
    </main>
  );
};
