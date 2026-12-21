import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navClass = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? "text-forest" : "text-slate-600 hover:text-forest"}`;

export const Navbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const accountPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "provider"
        ? "/provider/dashboard"
        : "/";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="page-shell flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-white">
            <BriefcaseBusiness size={19} />
          </span>
          <span>Service<span className="text-forest">Connect</span></span>
        </Link>
        <button className="rounded-lg p-2 text-ink md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`${menuOpen ? "absolute left-0 right-0 top-16 flex border-b bg-white p-5 shadow-soft" : "hidden"} flex-col gap-5 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          <NavLink to="/services" className={navClass} onClick={() => setMenuOpen(false)}>Explore services</NavLink>
          <NavLink to="/providers" className={navClass} onClick={() => setMenuOpen(false)}>Providers</NavLink>
          <NavLink to="/categories" className={navClass} onClick={() => setMenuOpen(false)}>Categories</NavLink>
          {user ? (
            <>
              <Link className="text-sm font-medium text-slate-600 hover:text-forest" to={accountPath}>{user.role === "admin" ? "Admin" : user.role === "provider" ? "Dashboard" : "Account"}</Link>
              {user.role === "provider" && <Link className="text-sm font-medium text-slate-600 hover:text-forest" to="/provider/services">My services</Link>}
              {user.role === "admin" && <Link className="text-sm font-medium text-slate-600 hover:text-forest" to="/admin/categories">Categories</Link>}
              <button onClick={handleLogout} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50">Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass} onClick={() => setMenuOpen(false)}>Log in</NavLink>
              <Link to="/register" className="rounded-lg bg-forest px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-ink">Join ServiceConnect</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
