import { getLocalDateParts } from "./daily";

const SERVER_EXPORT_DATE_KEY = getLocalDateParts(new Date()).dateKey;

export function getServerExportDateKey(): string {
  return SERVER_EXPORT_DATE_KEY;
}
