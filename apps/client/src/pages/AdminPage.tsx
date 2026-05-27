import { FormEvent, useEffect, useState } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Ban, BriefcaseBusiness, CalendarPlus, Image, UserRoundPlus } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { BusinessLogo } from "../components/BusinessLogo";
import { ConfirmDialog } from "../components/ConfirmDialog";
import {
  cancelBusinessBooking,
  createEmployee,
  createService,
  createSlot,
  fetchDashboard,
  updateBusiness
} from "../features/services/adminSlice";

export function AdminPage() {
  const dispatch = useAppDispatch();
  const { business, services, employees, slots, bookings } = useAppSelector((state) => state.admin);
  const [businessForm, setBusinessForm] = useState({ name: "", category: "", logoUrl: "" });
  const [serviceForm, setServiceForm] = useState({ name: "", description: "", durationMin: 60, price: 1500 });
  const [employeeForm, setEmployeeForm] = useState({ name: "", position: "" });
  const [slotForm, setSlotForm] = useState({ startsAt: "", serviceId: "", employeeId: "" });
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  useEffect(() => {
    if (business) {
      setBusinessForm({
        name: business.name,
        category: business.category,
        logoUrl: business.logoUrl
      });
    }
  }, [business]);

  useEffect(() => {
    if (!slotForm.serviceId && services[0]) {
      setSlotForm((form) => ({ ...form, serviceId: services[0].id }));
    }
  }, [services, slotForm.serviceId]);

  const submitService = async (event: FormEvent) => {
    event.preventDefault();
    await dispatch(createService(serviceForm));
    setServiceForm({ name: "", description: "", durationMin: 60, price: 1500 });
  };

  const submitBusiness = async (event: FormEvent) => {
    event.preventDefault();
    await dispatch(updateBusiness(businessForm));
  };

  const submitEmployee = async (event: FormEvent) => {
    event.preventDefault();
    await dispatch(createEmployee(employeeForm));
    setEmployeeForm({ name: "", position: "" });
  };

  const submitSlot = async (event: FormEvent) => {
    event.preventDefault();
    await dispatch(
      createSlot({
        startsAt: new Date(slotForm.startsAt).toISOString(),
        serviceId: slotForm.serviceId,
        employeeId: slotForm.employeeId || undefined
      })
    );
    setSlotForm((form) => ({ ...form, startsAt: "" }));
  };

  const handleCancelBooking = async () => {
    if (!bookingToCancel) {
      return;
    }

    await dispatch(cancelBusinessBooking(bookingToCancel));
    setBookingToCancel(null);
  };

  return (
    <>
      <section className="workspace admin-workspace">
      <div className="workspace-header">
        <div>
          <p className="eyebrow">Администрирование</p>
          <div className="business-heading">
            {business && <BusinessLogo business={business} />}
            <h1>{business?.name || "Панель бизнеса"}</h1>
          </div>
          <p className="muted">{business?.category || "Управление услугами, мастерами и свободными окнами"}</p>
        </div>
        <div className="stats">
          <div>
            <strong>{services.length}</strong>
            <span>услуг</span>
          </div>
          <div>
            <strong>{employees.length}</strong>
            <span>мастеров</span>
          </div>
          <div>
            <strong>{bookings.length}</strong>
            <span>броней</span>
          </div>
        </div>
      </div>

      <form className="panel form company-settings-form" onSubmit={submitBusiness}>
        <h2>
          <Image size={20} />
          Компания и логотип
        </h2>
        <div className="company-settings-grid">
          <label>
            Название компании
            <input value={businessForm.name} onChange={(event) => setBusinessForm({ ...businessForm, name: event.target.value })} required />
          </label>
          <label>
            Категория
            <input value={businessForm.category} onChange={(event) => setBusinessForm({ ...businessForm, category: event.target.value })} required />
          </label>
          <label>
            Ссылка на логотип
            <input
              value={businessForm.logoUrl}
              onChange={(event) => setBusinessForm({ ...businessForm, logoUrl: event.target.value })}
              placeholder="https://example.com/logo.png"
              type="url"
              required
            />
          </label>
          <button className="primary-button">Сохранить компанию</button>
        </div>
      </form>

      <div className="admin-grid">
        <form className="panel form" onSubmit={submitService}>
          <h2>
            <BriefcaseBusiness size={20} />
            Услуга
          </h2>
          <label>
            Название
            <input value={serviceForm.name} onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })} required />
          </label>
          <label>
            Описание
            <textarea value={serviceForm.description} onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })} />
          </label>
          <div className="two-columns">
            <label>
              Минуты
              <input
                type="number"
                min={15}
                step={15}
                value={serviceForm.durationMin}
                onChange={(event) => setServiceForm({ ...serviceForm, durationMin: Number(event.target.value) })}
              />
            </label>
            <label>
              Цена
              <input
                type="number"
                min={0}
                value={serviceForm.price}
                onChange={(event) => setServiceForm({ ...serviceForm, price: Number(event.target.value) })}
              />
            </label>
          </div>
          <button className="primary-button">Добавить услугу</button>
        </form>

        <form className="panel form" onSubmit={submitEmployee}>
          <h2>
            <UserRoundPlus size={20} />
            Мастер
          </h2>
          <label>
            Имя
            <input value={employeeForm.name} onChange={(event) => setEmployeeForm({ ...employeeForm, name: event.target.value })} required />
          </label>
          <label>
            Должность
            <input value={employeeForm.position} onChange={(event) => setEmployeeForm({ ...employeeForm, position: event.target.value })} required />
          </label>
          <button className="primary-button">Добавить мастера</button>
        </form>

        <form className="panel form" onSubmit={submitSlot}>
          <h2>
            <CalendarPlus size={20} />
            Свободное окно
          </h2>
          <label>
            Дата и время
            <input type="datetime-local" value={slotForm.startsAt} onChange={(event) => setSlotForm({ ...slotForm, startsAt: event.target.value })} required />
          </label>
          <label>
            Услуга
            <select value={slotForm.serviceId} onChange={(event) => setSlotForm({ ...slotForm, serviceId: event.target.value })} required>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Мастер
            <select value={slotForm.employeeId} onChange={(event) => setSlotForm({ ...slotForm, employeeId: event.target.value })}>
              <option value="">Без выбора мастера</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </label>
          <button className="primary-button" disabled={services.length === 0}>
            Создать окно
          </button>
        </form>
      </div>

      <section className="panel">
        <h2>Расписание</h2>
        <div className="table-list">
          {slots.map((slot) => (
            <div className="table-row" key={slot.id}>
              <span>{format(new Date(slot.startsAt), "d MMMM, HH:mm", { locale: ru })}</span>
              <strong>{slot.service.name}</strong>
              <span>{slot.employee?.name || "Без мастера"}</span>
              <span className={`status ${slot.status.toLowerCase()}`}>{slot.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Бронирования клиентов</h2>
        <div className="table-list">
          {bookings.map((booking) => (
            <div className="table-row action-row" key={booking.id}>
              <span>{format(new Date(booking.slot.startsAt), "d MMMM, HH:mm", { locale: ru })}</span>
              <strong>{booking.user?.name}</strong>
              <span>{booking.slot.service.name}</span>
              <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
              <button className="danger-button" onClick={() => setBookingToCancel(booking.id)}>
                <Ban size={16} />
                Отменить
              </button>
            </div>
          ))}
          {bookings.length === 0 && <p className="empty">Бронирований пока нет</p>}
        </div>
      </section>
      </section>
      <ConfirmDialog
        open={Boolean(bookingToCancel)}
        title="Отменить бронирование клиента?"
        description="После отмены клиентская запись исчезнет, а окно снова станет доступным."
        confirmText="Отменить запись"
        onConfirm={handleCancelBooking}
        onClose={() => setBookingToCancel(null)}
      />
    </>
  );
}
