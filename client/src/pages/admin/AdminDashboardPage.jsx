import { FolderKanban, Info } from "lucide-react";
import { Link } from "react-router-dom";

export const AdminDashboardPage = () => (
  <main className="page-shell py-12">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Administration</p>
    <h1 className="mt-2 text-3xl font-extrabold text-ink">Platform management</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Manage service categories available to providers and visitors. Platform analytics are not exposed by the current backend API.</p>
    <Link to="/admin/categories" className="mt-8 flex max-w-lg items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-soft">
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-leaf text-forest"><FolderKanban size={21} /></span>
      <span className="flex-1"><span className="block font-bold text-ink">Manage categories</span><span className="mt-1 block text-sm text-slate-500">Create categories, update details, and change their active status.</span></span>
    </Link>
    <div className="mt-6 flex max-w-lg gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"><Info size={18} className="shrink-0" /><p>There is no analytics endpoint in the current backend, so this dashboard does not show invented metrics.</p></div>
  </main>
);
