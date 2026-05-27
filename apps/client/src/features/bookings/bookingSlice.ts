import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../../app/api";
import { Booking } from "../ui/types";

type BookingState = {
  items: Booking[];
  status: "idle" | "loading" | "failed";
  error: string | null;
};

const initialState: BookingState = {
  items: [],
  status: "idle",
  error: null
};

export const fetchMyBookings = createAsyncThunk("bookings/fetchMine", async () => {
  const data = await apiFetch<{ bookings: Booking[] }>("/bookings");
  return data.bookings;
});

export const createBooking = createAsyncThunk("bookings/create", async (slotId: string) => {
  const data = await apiFetch<{ booking: Booking }>("/bookings", {
    method: "POST",
    body: JSON.stringify({ slotId })
  });
  return data.booking;
});

export const cancelMyBooking = createAsyncThunk("bookings/cancelMine", async (bookingId: string) => {
  await apiFetch<{ bookingId: string; slotId: string }>(`/bookings/${bookingId}/cancel`, {
    method: "PATCH"
  });
  return bookingId;
});

const bookingSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyBookings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.status = "idle";
        state.items = action.payload;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Не удалось загрузить бронирования";
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(cancelMyBooking.fulfilled, (state, action) => {
        state.items = state.items.filter((booking) => booking.id !== action.payload);
      });
  }
});

export default bookingSlice.reducer;
