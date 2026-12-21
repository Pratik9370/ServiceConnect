import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export const ProviderCard = ({ provider }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf text-lg font-bold text-forest">
      {provider.displayName?.charAt(0)?.toUpperCase() || "P"}
    </div>
    <h3 className="mt-4 text-lg font-bold text-ink">
      <Link to={`/providers/${provider.provider?.id}`} className="hover:text-forest">
        {provider.displayName}
      </Link>
    </h3>
    <p className="mt-1 text-sm font-medium text-forest">{provider.headline}</p>
    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{provider.bio}</p>
    {provider.location && (
      <div className="mt-4 flex items-center gap-1.5 text-sm text-slate-500">
        <MapPin size={15} /> {provider.location.area}, {provider.location.city}
      </div>
    )}
    <Link to={`/providers/${provider.provider?.id}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest">
      View profile <ArrowUpRight size={16} />
    </Link>
  </article>
);
