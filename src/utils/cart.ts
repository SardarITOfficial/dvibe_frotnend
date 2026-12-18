import type { CartLine, MenuCategory, MenuItem } from "@/types";

export type PricedCartLine = CartLine & {
  item: MenuItem;
  lineTotal: number;
};

export function findMenuItem(
  categories: MenuCategory[],
  menuItemId: string,
): MenuItem | undefined {
  return categories
    .flatMap((category) => category.items)
    .find((item) => item.id === menuItemId);
}

export function getPricedLines(
  lines: CartLine[],
  categories: MenuCategory[],
): PricedCartLine[] {
  return lines.flatMap((line) => {
    const item = findMenuItem(categories, line.menuItemId);

    return item
      ? [{ ...line, item, lineTotal: item.price * line.quantity }]
      : [];
  });
}

export function getCartTotal(lines: PricedCartLine[]): number {
  return lines.reduce((total, line) => total + line.lineTotal, 0);
}


const MAX_ORDER_NOTES_LENGTH = 500;

export function buildOrderNotes(
  orderNote: string,
  lines: PricedCartLine[],
): string {
  const lineNotes = lines
    .filter((line) => line.note.trim())
    .map((line) => `${line.item.name}: ${line.note.trim()}`);

  return [orderNote.trim(), ...lineNotes]
    .filter(Boolean)
    .join("\n")
    .slice(0, MAX_ORDER_NOTES_LENGTH);
}