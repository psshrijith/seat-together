const format = (options: Intl.DateTimeFormatOptions) => (date: string) =>
  new Date(date).toLocaleString("en-IN", options);

export const formatDate = format({
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
});
export const formatDay = format({ day: "numeric" });
export const formatMonth = format({ month: "short" });
export const formatTime = format({ weekday: "long", hour: "numeric", minute: "2-digit" });
