const TICKET_LABEL_KEYS = new Map<string, "adult" | "child">([
  ["adult", "adult"],
  ["adults", "adult"],
  ["adulto", "adult"],
  ["adultos", "adult"],
  ["child", "child"],
  ["children", "child"],
  ["criança", "child"],
  ["crianças", "child"],
]);

export function getTicketLabelKey(name: string) {
  return TICKET_LABEL_KEYS.get(name.trim().toLowerCase());
}