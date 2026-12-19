const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const dhakaDate = (now = new Date()) => calendar.format(now);

/** @param {string[]} ids @param {Record<string,string>} pins */
export function dailyId(ids, pins, date = dhakaDate()) {
  if (!ids.length) throw new Error("At least one published story is required");
  if (ids.includes(pins[date])) return pins[date];
  const days = (Date.parse(date) - Date.parse("2026-12-20")) / 86400000;
  return ids[((days % ids.length) + ids.length) % ids.length];
}
