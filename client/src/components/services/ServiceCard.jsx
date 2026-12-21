import { ArrowUpRight, BadgeDollarSign, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export const ServiceCard = ({ service }) => (
  <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
    <div className="flex items-start justify-between gap-3">
      <span className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-forest">
        {service.category?.name || "Service"}
      </span>
      <ArrowUpRight size={17} className="text-slate-400 transition group-hover:text-forest" />
    </div>
    <h3 className="mt-4 text-lg font-bold leading-snug text-ink">
      <Link to={`/services/${service._id}`} className="hover:text-forest">{service.title}</Link>
    </h3>
    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{service.description}</p>
    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
      {service.provider?._id ? (
        <div className="min-w-0">
          <Link to={`/providers/${service.provider._id}`} className="block truncate text-sm font-medium text-slate-600 hover:text-forest">
            {service.provider.name}
          </Link>
          {service.provider.location && <span className="mt-1 flex items-center gap-1 text-xs text-slate-400"><MapPin size={12} />{service.provider.location.area}, {service.provider.location.city}</span>}
        </div>
      ) : <span className="text-sm text-slate-500">{service.provider?.name || "Local provider"}</span>}
      <span className="flex items-center gap-1 text-sm font-bold text-ink">
        <BadgeDollarSign size={16} className="text-forest" />
        {service.priceType === "startingFrom" ? "From " : ""}{service.price}
      </span>
    </div>
  </article>
);
