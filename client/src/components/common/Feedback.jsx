import { AlertCircle, LoaderCircle } from "lucide-react";

export const Loading = ({ label = "Loading..." }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
    <LoaderCircle className="h-5 w-5 animate-spin text-forest" />
    {label}
  </div>
);

export const ErrorMessage = ({ children }) => (
  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
    <span>{children}</span>
  </div>
);

export const EmptyState = ({ title, children }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
    <h3 className="font-semibold text-ink">{title}</h3>
    {children && <p className="mt-2 text-sm text-slate-500">{children}</p>}
  </div>
);
