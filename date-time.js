export function formatLocalDateTime(date = new Date()) {
  const twoDigits = (value) => String(value).padStart(2, "0");
  const dateText = [
    twoDigits(date.getDate()),
    twoDigits(date.getMonth() + 1),
    String(date.getFullYear()).padStart(4, "0"),
  ].join("/");
  const timeText = [
    twoDigits(date.getHours()),
    twoDigits(date.getMinutes()),
    twoDigits(date.getSeconds()),
  ].join(":");

  return { dateText, timeText };
}
