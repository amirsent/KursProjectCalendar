export type Role = "CLIENT" | "ADMIN";
export type SlotStatus = "AVAILABLE" | "BOOKED" | "CLOSED";
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export type User = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: Role;
};

export type Business = {
  id: string;
  name: string;
  category: string;
  logoUrl: string;
  description?: string | null;
  address?: string | null;
  services: Service[];
  employees: Employee[];
};

export type Service = {
  id: string;
  name: string;
  description?: string | null;
  durationMin: number;
  price: number;
};

export type Employee = {
  id: string;
  name: string;
  position: string;
};

export type TimeSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: SlotStatus;
  service: Service;
  employee?: Employee | null;
  business?: Business;
};

export type Booking = {
  id: string;
  status: BookingStatus;
  notes?: string | null;
  slot: TimeSlot;
  user?: User;
  createdAt: string;
};
