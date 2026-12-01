const timestamp = (value: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const result = Date.UTC(year, month - 1, day);
  const date = new Date(result);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? result
    : null;
};

export function skiCoverageDays(departure: string, returnDate: string, start?: string, end?: string): number | null {
  if (!start && !end) {
    start = departure;
    end = returnDate;
  }
  if (!start || !end) return null;
  const tripStart = timestamp(departure);
  const tripEnd = timestamp(returnDate);
  const coverageStart = timestamp(start);
  const coverageEnd = timestamp(end);
  if (tripStart === null || tripEnd === null || coverageStart === null || coverageEnd === null ||
      tripEnd < tripStart || coverageStart < tripStart || coverageEnd > tripEnd || coverageEnd < coverageStart) return null;
  return (coverageEnd - coverageStart) / 86_400_000 + 1;
}