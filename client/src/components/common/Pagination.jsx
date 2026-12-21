import { ChevronLeft, ChevronRight } from "lucide-react";

export const Pagination = ({ currentPage, pages, onChange }) => {
  if (!pages || pages <= 1) return null;

  return (
    <div className="mt-9 flex items-center justify-center gap-4">
      <button
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40"
        disabled={currentPage <= 1}
        onClick={() => onChange(currentPage - 1)}
      >
        <ChevronLeft size={16} /> Previous
      </button>
      <span className="text-sm text-slate-600">Page {currentPage} of {pages}</span>
      <button
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40"
        disabled={currentPage >= pages}
        onClick={() => onChange(currentPage + 1)}
      >
        Next <ChevronRight size={16} />
      </button>
    </div>
  );
};
