import * as yup from "yup";

export const partnerEventSchema = yup.object({
  title: yup.string().trim().required(),
  eventDate: yup.string().trim().required(),
  startTime: yup.string().trim().required(),
  capacity: yup
    .number()
    .transform((value, original) => (original === "" ? undefined : value))
    .integer()
    .min(1),
});