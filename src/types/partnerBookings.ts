export type PartnerOrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type PartnerReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export type PartnerBookingStatus =
  | PartnerOrderStatus
  | PartnerReservationStatus;

export type PartnerPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PartnerOrderItem = {
  id: string;
  menuItemId: string | null;
  itemName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
};
export type PartnerOrderType = "TAKEAWAY" | "DELIVERY";

export type PartnerPaymentMethod = "CASH";
export type PartnerOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  notes: string | null;
  orderType: PartnerOrderType;
  deliveryAddress: string | null;
  paymentMethod: PartnerPaymentMethod;
  subtotal: string;
  total: string;
  status: PartnerOrderStatus;
  createdAt: string;
  items: PartnerOrderItem[];
};

export type PaginatedPartnerOrders = {
  orders: PartnerOrder[];
  pagination: PartnerPagination;
};

export type PartnerReservation = {
  id: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  specialRequest: string | null;
  status: PartnerReservationStatus;
  createdAt: string;
};

export type PaginatedPartnerReservations = {
  reservations: PartnerReservation[];
  pagination: PartnerPagination;
};

export type SalesPeriod = "today" | "week" | "month" | "year";

export type PartnerSale = {
  id: string;
  orderNumber: string;
  total: string;
  createdAt: string;
  completedAt: string;
};

export type PartnerSalesSummary = {
  orderCount: number;
  revenue: string;
  average: string;
  largest: string;
  sales: PartnerSale[];
};
