import { CalendarDays, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout } from "../features/auth/authSlice";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <CalendarDays size={24} />
          <span>Booking Calendar</span>
        </Link>

        <nav className="nav">
          {user?.role === "CLIENT" && <NavLink to="/">Компании</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin">Админ-панель</NavLink>}
          {!user && <NavLink to="/login">Войти</NavLink>}
          {!user && <NavLink to="/register">Регистрация</NavLink>}
        </nav>

        {user && (
          <div className="profile-pill">
            {user.role === "ADMIN" ? <ShieldCheck size={18} /> : <UserRound size={18} />}
            <span>{user.name}</span>
            <button className="icon-button" onClick={handleLogout} title="Выйти">
              <LogOut size={18} />
            </button>
          </div>
        )}
      </header>

      <main className="page">{children}</main>
    </div>
  );
}
