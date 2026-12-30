import type { ReactNode } from 'react';

export type OrderStatus =
  | 'Order Placed'
  | 'Payment Verified'
  | 'Packed (CertiCard)'
  | 'Out for Delivery'
  | 'Delivered';

export type FulfillmentMethod = 'delivery' | 'pickup';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  weight: number;
  purityCode: string;
  quantity: number;
  ratePerGram: number;
  baseGoldValue: number;
  makingCharge: number;
  gst: number;
  lineTotal: number;
  image: string;
}

export interface OrderHistoryEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  customer: {
    name: string;
    phone: string;
  };
  fulfillment: {
    method: FulfillmentMethod;
    address: string;
    city: string;
    pincode: string;
    pickupSlot: string;
  };
  paymentMethod: string;
  awb: string;
  latestNote: string;
  items: OrderItemSnapshot[];
  totals: {
    totalWeight: number;
    baseGold: number;
    making: number;
    gst: number;
    total: number;
  };
  history: OrderHistoryEvent[];
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export interface ComplaintRecord {
  id: string;
  createdAt: string;
  status: TicketStatus | string;
  orderId?: string;
  category?: string;
  name?: string;
  phone?: string;
  message: string;
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  status: TicketStatus | string;
  name?: string;
  phone?: string;
  pieceCode?: string;
  pieceTitle?: string;
  netWeight?: string;
  message: string;
}

export interface CreateOrderPayload {
  customer: {
    name: string;
    phone: string;
  };
  fulfillment: {
    method: FulfillmentMethod;
    address: string;
    city: string;
    pincode: string;
    pickupSlot: string;
  };
  paymentMethod: string;
  items: OrderItemSnapshot[];
  totals: {
    totalWeight: number;
    baseGold: number;
    making: number;
    gst: number;
    total: number;
  };
}

export interface OrderContextValue {
  orders: OrderRecord[];
  complaints: ComplaintRecord[];
  inquiries: InquiryRecord[];
  orderStatuses: OrderStatus[];
  createOrder: (payload: CreateOrderPayload) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string, awb?: string) => void;
  updateOrderNote: (orderId: string, note?: string, awb?: string) => void;
  addComplaint: (entry: Omit<ComplaintRecord, 'id' | 'createdAt' | 'status'>) => ComplaintRecord;
  addInquiry: (entry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>) => InquiryRecord;
  updateComplaintStatus: (complaintId: string, status: TicketStatus) => void;
  updateInquiryStatus: (inquiryId: string, status: TicketStatus) => void;
  getOrderById: (rawId: string | undefined) => OrderRecord | undefined;
}

export declare const ORDERS_STORAGE_KEY: string;
export declare const ORDER_STATUSES: OrderStatus[];
export declare function normalizeOrderKey(rawId: string | undefined): string;
export declare function OrderProvider(props: { children: ReactNode }): ReactNode;
export declare function useOrders(): OrderContextValue;
