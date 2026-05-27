import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../../app/api";
import { Booking, Business, Employee, Service, TimeSlot } from "../ui/types";

type AdminState = {
  business: Business | null;
  services: Service[];
  employees: Employee[];
  slots: TimeSlot[];
  bookings: Booking[];
  status: "idle" | "loading" | "failed";
  error: string | null;
};

const initialState: AdminState = {
  business: null,
  services: [],
  employees: [],
  slots: [],
  bookings: [],
  status: "idle",
  error: null
};

export const fetchDashboard = createAsyncThunk("admin/dashboard", async () =>
  apiFetch<Omit<AdminState, "status" | "error">>("/admin/dashboard")
);

export const createService = createAsyncThunk(
  "admin/createService",
  async (payload: { name: string; description?: string; durationMin: number; price: number }) => {
    const data = await apiFetch<{ service: Service }>("/admin/services", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    return data.service;
  }
);

export const createEmployee = createAsyncThunk(
  "admin/createEmployee",
  async (payload: { name: string; position: string }) => {
    const data = await apiFetch<{ employee: Employee }>("/admin/employees", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    return data.employee;
  }
);

export const createSlot = createAsyncThunk(
  "admin/createSlot",
  async (payload: { startsAt: string; serviceId: string; employeeId?: string }) => {
    const data = await apiFetch<{ slot: TimeSlot }>("/admin/slots", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    return data.slot;
  }
);

export const updateBusiness = createAsyncThunk(
  "admin/updateBusiness",
  async (payload: { name: string; category: string; logoUrl: string }) => {
    const data = await apiFetch<{ business: Business }>("/admin/business", {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
    return data.business;
  }
);

export const cancelBusinessBooking = createAsyncThunk("admin/cancelBooking", async (bookingId: string) => {
  const data = await apiFetch<{ bookingId: string; slotId: string }>(`/admin/bookings/${bookingId}/cancel`, {
    method: "PATCH"
  });
  return data;
});

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.status = "idle";
        state.business = action.payload.business;
        state.services = action.payload.services;
        state.employees = action.payload.employees;
        state.slots = action.payload.slots;
        state.bookings = action.payload.bookings;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Не удалось загрузить админ-панель";
      })
      .addCase(createService.fulfilled, (state, action) => {
        state.services.push(action.payload);
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.employees.push(action.payload);
      })
      .addCase(createSlot.fulfilled, (state, action) => {
        state.slots.push(action.payload);
      })
      .addCase(updateBusiness.fulfilled, (state, action) => {
        state.business = action.payload;
      })
      .addCase(cancelBusinessBooking.fulfilled, (state, action) => {
        state.bookings = state.bookings.filter((booking) => booking.id !== action.payload.bookingId);
        const slot = state.slots.find((item) => item.id === action.payload.slotId);
        if (slot) {
          slot.status = "AVAILABLE";
        }
      });
  }
});

export default adminSlice.reducer;
