import { useEffect, useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks
} from "date-fns";
import { ru } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Clock, Scissors, XCircle } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { cancelMyBooking, createBooking, fetchMyBookings } from "../features/bookings/bookingSlice";
import { fetchBusinesses, fetchSlots } from "../features/slots/slotSlice";
import { TimeSlot } from "../features/ui/types";

type CalendarMode = "day" | "week" | "month";

export function CalendarPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { businessId } = useParams();
  const { user } = useAppSelector((state) => state.auth);
  const { slots, businesses, status } = useAppSelector((state) => state.slots);
  const bookings = useAppSelector((state) => state.bookings.items);
  const [mode, setMode] = useState<CalendarMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [serviceId, setServiceId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  const range = useMemo(() => {
    if (mode === "day") {
      return { from: startOfDay(currentDate), to: endOfDay(currentDate) };
    }
    if (mode === "month") {
      return { from: startOfMonth(currentDate), to: endOfMonth(currentDate) };
    }
    return { from: startOfWeek(currentDate, { weekStartsOn: 1 }), to: endOfWeek(currentDate, { weekStartsOn: 1 }) };
  }, [currentDate, mode]);

  const days = useMemo(() => {
    const result: Date[] = [];
    let day = range.from;
    while (day <= range.to) {
      result.push(day);
      day = addDays(day, 1);
    }
    return result;
  }, [range]);

  const catalog = businesses.find((business) => business.id === businessId);
  const bookingsForCompany = bookings.filter((booking) => booking.slot.business?.id === businessId);

  useEffect(() => {
    dispatch(fetchBusinesses());
  }, [dispatch]);

  useEffect(() => {
    if (!businessId) {
      return;
    }

    dispatch(
      fetchSlots({
        businessId,
        from: range.from.toISOString(),
        to: range.to.toISOString(),
        serviceId: serviceId || undefined,
        employeeId: employeeId || undefined
      })
    );
  }, [businessId, dispatch, employeeId, range.from, range.to, serviceId]);

  useEffect(() => {
    if (user) {
      dispatch(fetchMyBookings());
    }
  }, [dispatch, user]);

  const moveDate = (direction: "prev" | "next") => {
    if (mode === "day") setCurrentDate((date) => addDays(date, direction === "next" ? 1 : -1));
    if (mode === "week") setCurrentDate((date) => (direction === "next" ? addWeeks(date, 1) : subWeeks(date, 1)));
    if (mode === "month") setCurrentDate((date) => (direction === "next" ? addMonths(date, 1) : subMonths(date, 1)));
  };

  const handleBook = async (slotId: string) => {
    if (!user) {
      navigate("/login");
      return;
    }

    await dispatch(createBooking(slotId));
    if (businessId) {
      dispatch(
        fetchSlots({
          businessId,
          from: range.from.toISOString(),
          to: range.to.toISOString(),
          serviceId: serviceId || undefined,
          employeeId: employeeId || undefined
        })
      );
    }
  };

  const handleCancelBooking = async () => {
    if (!bookingToCancel) {
      return;
    }

    await dispatch(cancelMyBooking(bookingToCancel));
    setBookingToCancel(null);
    if (businessId) {
      dispatch(
        fetchSlots({
          businessId,
          from: range.from.toISOString(),
          to: range.to.toISOString(),
          serviceId: serviceId || undefined,
          employeeId: employeeId || undefined
        })
      );
    }
  };

  if (!businessId) {
    return null;
  }

  return (
    <>
      <section className="workspace">
      <div className="workspace-header">
        <div>
          <p className="eyebrow">Онлайн-бронирование</p>
          <h1>{catalog?.name || "Выберите свободное окно"}</h1>
          <p className="muted">
            {catalog
              ? `${catalog.category}. Слоты создаются администратором и подтверждаются автоматически.`
              : "Загружаем компанию..."}
          </p>
        </div>
        <div className="calendar-toolbar">
          <Link className="secondary-button" to="/">
            Сменить компанию
          </Link>
          <div className="calendar-actions">
            <button className="icon-button" onClick={() => moveDate("prev")} title="Назад">
              <ChevronLeft size={20} />
            </button>
            <strong>{format(currentDate, "LLLL yyyy", { locale: ru })}</strong>
            <button className="icon-button" onClick={() => moveDate("next")} title="Вперёд">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="filters">
        <div className="segmented">
          <button className={mode === "day" ? "active" : ""} onClick={() => setMode("day")}>
            День
          </button>
          <button className={mode === "week" ? "active" : ""} onClick={() => setMode("week")}>
            Неделя
          </button>
          <button className={mode === "month" ? "active" : ""} onClick={() => setMode("month")}>
            Месяц
          </button>
        </div>

        <select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
          <option value="">Все услуги</option>
          {catalog?.services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>

        <select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
          <option value="">Любой мастер</option>
          {catalog?.employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name}
            </option>
          ))}
        </select>
      </div>

      <div className={`calendar-grid ${mode}`}>
        {days.map((day) => (
          <article className="day-column" key={day.toISOString()}>
            <div className="day-title">
              <span>{format(day, "EEE", { locale: ru })}</span>
              <strong>{format(day, "d MMM", { locale: ru })}</strong>
            </div>
            <div className="slot-list">
              {slots.filter((slot) => isSameDay(new Date(slot.startsAt), day)).map((slot) => (
                <SlotCard key={slot.id} slot={slot} onBook={handleBook} />
              ))}
              {slots.filter((slot) => isSameDay(new Date(slot.startsAt), day)).length === 0 && (
                <p className="empty">Свободных окон нет</p>
              )}
            </div>
          </article>
        ))}
      </div>

      {status === "loading" && <p className="muted">Загружаем календарь...</p>}

      {user && (
        <section className="panel bookings-panel">
          <h2>Мои бронирования</h2>
          <div className="booking-list">
            {bookingsForCompany.map((booking) => (
              <div className="booking-row" key={booking.id}>
                <span>{format(new Date(booking.slot.startsAt), "d MMMM, HH:mm", { locale: ru })}</span>
                <strong>{booking.slot.service.name}</strong>
                <span>{booking.slot.employee?.name || "Без выбора мастера"}</span>
                <button className="danger-button" onClick={() => setBookingToCancel(booking.id)}>
                  <XCircle size={16} />
                  Отменить
                </button>
              </div>
            ))}
            {bookingsForCompany.length === 0 && <p className="empty">Пока нет активных бронирований</p>}
          </div>
        </section>
      )}
      </section>
      <ConfirmDialog
        open={Boolean(bookingToCancel)}
        title="Отменить бронирование?"
        description="После отмены это окно снова станет доступным для записи."
        confirmText="Отменить бронирование"
        onConfirm={handleCancelBooking}
        onClose={() => setBookingToCancel(null)}
      />
    </>
  );
}

function SlotCard({ slot, onBook }: { slot: TimeSlot; onBook: (slotId: string) => void }) {
  return (
    <div className="slot-card">
      <div>
        <div className="slot-time">
          <Clock size={16} />
          {format(new Date(slot.startsAt), "HH:mm")} - {format(new Date(slot.endsAt), "HH:mm")}
        </div>
        <strong>{slot.service.name}</strong>
        <p>{slot.employee?.name || "Любой мастер"}</p>
      </div>
      <div className="slot-footer">
        <span>
          <Scissors size={15} />
          {slot.service.price} ₽
        </span>
        <button onClick={() => onBook(slot.id)}>Записаться</button>
      </div>
    </div>
  );
}
