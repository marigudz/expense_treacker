const CURRENCY = { style: 'currency', currency: 'RUB' };

const noCents = new Intl.NumberFormat('ru-RU', {
  ...CURRENCY,
  maximumFractionDigits: 0,
});

const withCents = new Intl.NumberFormat('ru-RU', {
  ...CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Копейки → «1 240,50 ₽» (без копеек, если сумма целая). */
export function formatKopecks(kopecks) {
  return kopecks % 100 === 0 ? noCents.format(kopecks / 100) : withCents.format(kopecks / 100);
}

/** Строка «1 240,50» / «1240.5» → целые копейки. null — если это не сумма. */
export function parseAmountToKopecks(input) {
  const normalized = String(input ?? '')
    .replace(/\s+/g, '')
    .replace(',', '.');

  if (!normalized) return null;
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(normalized)) return null;

  const [rubles, fraction = ''] = normalized.split('.');
  return Number(rubles) * 100 + Number(`${fraction}00`.slice(0, 2));
}

/** Копейки → строка для поля ввода: «50000» или «1234,50». */
export function kopecksToRubles(kopecks) {
  return kopecks % 100 === 0 ? String(kopecks / 100) : (kopecks / 100).toFixed(2).replace('.', ',');
}
