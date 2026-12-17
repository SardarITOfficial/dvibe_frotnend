const CAPE_VERDE_TIME_ZONE = "Atlantic/Cape_Verde";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: CAPE_VERDE_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CAPE_VERDE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toMinutes(value: string | undefined): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value?.trim() ?? "");

  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function getCapeVerdeMinutes(date: Date): number {
  const parts = timeFormatter.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);

  return hour * 60 + minute;
}

export function getCapeVerdeDateKey(date = new Date()): string {
  return dateKeyFormatter.format(date);
}

function isWithinPeriod(period: string, current: number): boolean {
  const [openValue, closeValue] = period.split("-");
  const open = toMinutes(openValue);
  const close = toMinutes(closeValue);

  if (open === null || close === null) return false;

  return open < close
    ? current >= open && current < close
    : current >= open || current < close;
}

export function isOpenNow(hours: string, now = new Date()): boolean {
  const current = getCapeVerdeMinutes(now);

  return hours.split(",").some((period) => isWithinPeriod(period, current));
}