import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { register } from "../features/auth/authSlice";

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.auth);
  const [role, setRole] = useState<"CLIENT" | "ADMIN">("CLIENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState("Услуги");
  const [businessLogoUrl, setBusinessLogoUrl] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await dispatch(register({ name, email, password, role, businessName, businessCategory, businessLogoUrl }));

    if (register.fulfilled.match(result)) {
      navigate(result.payload.user.role === "ADMIN" ? "/admin" : "/");
    }
  };

  return (
    <section className="auth-grid">
      <div>
        <p className="eyebrow">Быстрый старт</p>
        <h1>Создайте аккаунт клиента или администратора</h1>
        <p className="muted">
          Администратор получает собственный бизнес-профиль и может сразу добавить услуги, мастеров и окна.
        </p>
      </div>

      <form className="panel form" onSubmit={handleSubmit}>
        <h2>Регистрация</h2>
        <div className="segmented">
          <button type="button" className={role === "CLIENT" ? "active" : ""} onClick={() => setRole("CLIENT")}>
            Клиент
          </button>
          <button type="button" className={role === "ADMIN" ? "active" : ""} onClick={() => setRole("ADMIN")}>
            Администратор
          </button>
        </div>
        <label>
          Имя
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        <label>
          Пароль
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={6} required />
        </label>
        {role === "ADMIN" && (
          <>
            <label>
              Название компании
              <input value={businessName} onChange={(event) => setBusinessName(event.target.value)} required />
            </label>
            <label>
              Логотип компании
              <input
                value={businessLogoUrl}
                onChange={(event) => setBusinessLogoUrl(event.target.value)}
                placeholder="https://example.com/logo.png"
                type="url"
                required
              />
            </label>
            <label>
              Категория
              <input value={businessCategory} onChange={(event) => setBusinessCategory(event.target.value)} required />
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button className="primary-button" disabled={status === "loading"}>
          <UserPlus size={18} />
          {status === "loading" ? "Создаём..." : "Создать аккаунт"}
        </button>
      </form>
    </section>
  );
}
