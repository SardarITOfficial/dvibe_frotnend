import { object, string } from "yup";

import { ORDER_TYPES } from "@/constants/order";
import type { OrderType } from "@/types";

type OrderValues = {
  name: string;
  phone: string;
  note: string;
  orderType?: OrderType;
  address?: string;
};

export const orderSchema = object({
  name: string().trim().min(2).required(),
  phone: string()
    .trim()
    .matches(/^\+?[\d\s-]{7,20}$/)
    .required(),
  note: string().trim().max(300),
  orderType: string().oneOf([...ORDER_TYPES]),
  address: string()
    .trim()
    .max(200)
    .when("orderType", {
      is: "DELIVERY",
      then: (schema) => schema.required(),
    }),
});

export function isOrderFieldValid(
  field: keyof OrderValues,
  values: OrderValues,
): boolean {
  try {
    orderSchema.validateSyncAt(field, values);
    return true;
  } catch {
    return false;
  }
}