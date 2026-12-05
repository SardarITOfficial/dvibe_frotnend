import * as yup from "yup";

export const partnerCategorySchema = yup.object({
  name: yup.string().trim().required(),
  sortOrder: yup
    .number()
    .transform((value, original) => (original === "" ? undefined : value))
    .integer()
    .min(0),
});

export const partnerItemSchema = yup.object({
  categoryId: yup.string().trim().required(),
  name: yup.string().trim().required(),
  price: yup
    .number()
    .typeError("price")
    .positive()
    .max(99999999.99)
    .required()
    .test(
      "max-2-decimals",
      "price",
      (value) =>
        value === undefined ||
        Math.abs(Math.round(value * 100) - value * 100) < 1e-6,
    ),
});