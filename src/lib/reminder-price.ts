export type ReminderPriceParts = {
  amount: number;
  currency: string | null;
  unit: string | null;
};

const NOTION_NUMBER_CURRENCY: Record<string, string> = {
  euro: "EUR",
  dollar: "USD",
  canadian_dollar: "CAD",
  pound: "GBP",
  ruble: "RUB",
  franc: "CHF",
  zloty: "PLN",
  krona: "SEK",
  norwegian_krone: "NOK",
  danish_krone: "DKK",
};

export function currencyFromNotionNumberFormat(format?: string | null): string | null {
  if (!format) return null;
  return NOTION_NUMBER_CURRENCY[format] || null;
}

export function parseReminderPrice(raw: unknown, fallbackCurrency?: string | null): ReminderPriceParts | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return { amount: raw, currency: fallbackCurrency || null, unit: null };
  }
  if (typeof raw !== "string") return null;
  const text = raw.trim();
  if (!text) return null;
  const compact = text.replace(/\s/g, "").replace(",", ".");
  const match = compact.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const amount = Number(match[0]);
  if (!Number.isFinite(amount)) return null;

  let currency = fallbackCurrency || null;
  if (/€|eur\b|евро|євро/i.test(text)) currency = "EUR";
  else if (/\bUSD\b|\$|долл/i.test(text)) currency = "USD";
  else if (/\bGBP\b|£/i.test(text)) currency = "GBP";

  let unit: string | null = null;
  if (/\/\s*(мес|міс|month|mo)/i.test(text)) unit = "мес";
  else if (/\/\s*(год|рік|year|yr)/i.test(text)) unit = "год";

  return { amount, currency, unit };
}

export function formatReminderPrice(
  amount: number | null | undefined,
  currency?: string | null,
  unit?: string | null,
): string | null {
  if (amount == null || !Number.isFinite(Number(amount))) return null;
  const value = Number(amount).toFixed(2);
  const code = (currency || "").toUpperCase();
  const core =
    code === "EUR"
      ? `€${value}`
      : code === "USD"
        ? `$${value}`
        : code === "GBP"
          ? `£${value}`
          : code
            ? `${value} ${code}`
            : value;
  return unit ? `${core}/${unit}` : core;
}
