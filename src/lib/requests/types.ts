export type BookingRequest = {
  id: string;
  createdAt: string;
  status: "pending";
  propertySlug: string;
  propertyName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  adults?: number;
  childrenAges?: number[];
  name: string;
  email: string;
  phone: string;
  estimatedTotal: number;
  currency: "EUR";
};
