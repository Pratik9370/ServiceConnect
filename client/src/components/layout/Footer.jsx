import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="mt-20 border-t border-slate-200 bg-white">
    <div className="page-shell flex flex-col gap-5 py-9 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <Link to="/" className="font-bold text-ink">Service<span className="text-forest">Connect</span></Link>
      <p>Find local expertise. Connect directly.</p>
      <div className="flex gap-5">
        <Link to="/services" className="hover:text-forest">Explore services</Link>
        <Link to="/register" className="hover:text-forest">For providers</Link>
      </div>
    </div>
  </footer>
);
