import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { login } from "../features/auth/authSlice";

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await dispatch(login({ email, password }));

    if (login.fulfilled.match(result)) {
      navigate(result.payload.user.role === "ADMIN" ? "/admin" : "/");
    }
  };

  return (
    <section className="auth-grid">
      <div>
        <p className="eyebrow">Единая запись для малого бизнеса</p>
        <h1>Календарь услуг, мастеров и свободных окон</h1>
        <p className="muted">
          Клиенты выбирают удобное время, администратор управляет услугами, мастерами и расписанием.
        </p>
      </div>

      <form className="panel form" onSubmit={handleSubmit}>
        <h2>Вход</h2>
        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        <label>
          Пароль
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="primary-button" disabled={status === "loading"}>
          <LogIn size={18} />
          {status === "loading" ? "Входим..." : "Войти"}
        </button>
      </form>
    </section>
  );
}
