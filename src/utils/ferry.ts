export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0];

// 7 January 2024 was a Sunday, so adding the day number gives that weekday.
export const formatWeekday = (day: number, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  }).format(Date.UTC(2024, 0, 7 + day));