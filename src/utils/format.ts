const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (char) =>
    String(ARABIC_DIGITS.indexOf(char as (typeof ARABIC_DIGITS)[number]))
  );
}

export function formatPrice(amount: number): string {
  return `${toArabicDigits(Math.round(amount))} ج.م`;
}

export function formatArabicDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatArabicDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
