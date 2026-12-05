import { TRANSLATION_LOCALES } from "@/constants/partnerMenu";
import type {
  CreatePartnerCategoryInput,
  CreatePartnerItemInput,
  PartnerMenuCategory,
  PartnerTranslations,
} from "@/types";

const text = (data: FormData, field: string) => String(data.get(field) ?? "");

const optional = (value: string) => value.trim() || null;

export function readFields<K extends string>(
  data: FormData,
  fields: readonly K[],
): Record<K, string> {
  return Object.fromEntries(
    fields.map((field) => [field, text(data, field)]),
  ) as Record<K, string>;
}

export function readTranslations(data: FormData): PartnerTranslations | null {
  const result: PartnerTranslations = {};

  for (const locale of TRANSLATION_LOCALES) {
    const name = text(data, `name-${locale}`).trim();
    const description = text(data, `description-${locale}`).trim();

    if (!name && !description) continue;

    const entry: { name?: string; description?: string } = {};
    if (name) entry.name = name;
    if (description) entry.description = description;
    result[locale] = entry;
  }

  return Object.keys(result).length > 0 ? result : null;
}

export function getTranslationValue(
  translations: PartnerTranslations | null,
  locale: string,
  field: "name" | "description",
): string {
  return translations?.[locale]?.[field] ?? "";
}

export function isCategoryVisible(category: PartnerMenuCategory): boolean {
  return category.isActive && category.items.some((item) => item.isAvailable);
}

export function buildCategoryPayload(data: FormData): CreatePartnerCategoryInput {
  const sortOrder = text(data, "sortOrder").trim();

  return {
    name: text(data, "name").trim(),
    description: optional(text(data, "description")),
    sortOrder: sortOrder === "" ? undefined : Number(sortOrder),
    isActive: data.get("isActive") === "on",
    translations: readTranslations(data),
  };
}

export function buildItemPayload(data: FormData): CreatePartnerItemInput {
  return {
    categoryId: text(data, "categoryId"),
    name: text(data, "name").trim(),
    description: optional(text(data, "description")),
    price: Number(text(data, "price").trim()),
    translations: readTranslations(data),
  };
}