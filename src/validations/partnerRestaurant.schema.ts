import * as yup from "yup";

const coordinate = (limit: number) =>
  yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .min(-limit)
    .max(limit);

export const partnerRestaurantSchema = yup.object({
  name: yup.string().trim().required(),
  description: yup.string(),
  address: yup.string().trim().required(),
  phone: yup.string().trim().required(),
  whatsappNumber: yup.string(),
  email: yup.string().trim().email(),
  latitude: coordinate(90),
  longitude: coordinate(180),
});