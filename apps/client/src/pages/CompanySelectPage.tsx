import { useEffect } from "react";
import { Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchBusinesses } from "../features/slots/slotSlice";
import { BusinessLogo } from "../components/BusinessLogo";

export function CompanySelectPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { businesses, status } = useAppSelector((state) => state.slots);

  useEffect(() => {
    dispatch(fetchBusinesses());
  }, [dispatch]);

  return (
    <section className="workspace">
      <div className="workspace-header">
        <div>
          <p className="eyebrow">Выбор компании</p>
          <h1>Где хотите забронировать услугу?</h1>
          <p className="muted">Выберите компанию, затем откроется календарь её услуг, мастеров и свободных окон.</p>
        </div>
      </div>

      {status === "loading" && <p className="muted">Загружаем компании...</p>}

      <div className="company-grid">
        {businesses.map((business) => (
          <button className="company-card" key={business.id} onClick={() => navigate(`/companies/${business.id}/calendar`)}>
            <BusinessLogo business={business} />
            <span>
              <strong>{business.name}</strong>
              <small>{business.category}</small>
            </span>
          </button>
        ))}
      </div>

      {businesses.length === 0 && status !== "loading" && (
        <div className="panel empty-state">
          <Building2 size={36} />
          <h2>Компаний пока нет</h2>
          <p className="muted">Сначала администратор должен зарегистрироваться и создать компанию.</p>
        </div>
      )}
    </section>
  );
}
