import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch } from "../../app/api";
import { Business, TimeSlot } from "../ui/types";

type SlotState = {
  slots: TimeSlot[];
  businesses: Business[];
  status: "idle" | "loading" | "failed";
  error: string | null;
};

const initialState: SlotState = {
  slots: [],
  businesses: [],
  status: "idle",
  error: null
};

export const fetchBusinesses = createAsyncThunk("slots/businesses", async () => {
  const data = await apiFetch<{ businesses: Business[] }>("/businesses");
  return data.businesses;
});

export const fetchSlots = createAsyncThunk(
  "slots/fetch",
  async (params: { businessId: string; from: string; to: string; serviceId?: string; employeeId?: string }) => {
    const query = new URLSearchParams();
    query.set("businessId", params.businessId);
    query.set("from", params.from);
    query.set("to", params.to);
    if (params.serviceId) query.set("serviceId", params.serviceId);
    if (params.employeeId) query.set("employeeId", params.employeeId);

    const data = await apiFetch<{ slots: TimeSlot[] }>(`/slots?${query.toString()}`);
    return data.slots;
  }
);

const slotSlice = createSlice({
  name: "slots",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSlots.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSlots.fulfilled, (state, action) => {
        state.status = "idle";
        state.slots = action.payload;
      })
      .addCase(fetchSlots.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Не удалось загрузить слоты";
      })
      .addCase(fetchBusinesses.fulfilled, (state, action) => {
        state.businesses = action.payload;
      });
  }
});

export default slotSlice.reducer;
