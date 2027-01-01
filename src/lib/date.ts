export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';

/** Trả về chuỗi ngày YYYY-MM-DD theo múi giờ Việt Nam (UTC+7). */
export function vnIsoDate(input: Date | number = Date.now()): string {
  return new Date(input).toLocaleDateString('en-CA', { timeZone: VN_TIMEZONE });
}

/** Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD). */
export function todayIsoDate(): string {
  return vnIsoDate(Date.now());
}

/** Ngày hôm qua theo giờ Việt Nam (YYYY-MM-DD). */
export function yesterdayIsoDate(): string {
  return vnIsoDate(Date.now() - 24 * 60 * 60 * 1000);
}
