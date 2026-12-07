import type { PartnerMenuCategory } from "@/types";

export type PartnerMenuStats = {
  totalItems: number;
  availableItems: number;
  unavailableItems: number;
  totalCategories: number;
  itemsPerCategory: { id: string; name: string; count: number }[];
};

export function getPartnerMenuStats(
  categories: PartnerMenuCategory[],
): PartnerMenuStats {
  const items = categories.flatMap((category) => category.items);
  const availableItems = items.filter((item) => item.isAvailable).length;

  return {
    totalItems: items.length,
    availableItems,
    unavailableItems: items.length - availableItems,
    totalCategories: categories.length,
    itemsPerCategory: categories.map(({ id, name, items: categoryItems }) => ({
      id,
      name,
      count: categoryItems.length,
    })),
  };
}