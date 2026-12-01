import { describe, expect, it } from "vitest";
import { currencyFromNotionNumberFormat, formatReminderPrice, parseReminderPrice } from "./reminder-price";

describe("parseReminderPrice", () => {
  it("keeps USD and monthly unit from Notion phone prices", () => {
    expect(parseReminderPrice("25 USD/мес")).toEqual({ amount: 25, currency: "USD", unit: "мес" });
    expect(parseReminderPrice("15 USD/мес")).toEqual({ amount: 15, currency: "USD", unit: "мес" });
    expect(parseReminderPrice("€7,5/мес")).toEqual({ amount: 7.5, currency: "EUR", unit: "мес" });
    expect(parseReminderPrice("€4/мес")).toEqual({ amount: 4, currency: "EUR", unit: "мес" });
  });

  it("uses the Notion number format only when the text has no currency", () => {
    expect(parseReminderPrice(8, "EUR")).toEqual({ amount: 8, currency: "EUR", unit: null });
    expect(parseReminderPrice("25 USD/мес", "EUR")).toEqual({ amount: 25, currency: "USD", unit: "мес" });
  });
});

describe("formatReminderPrice", () => {
  it("does not default unknown amounts to euro", () => {
    expect(formatReminderPrice(32)).toBe("32.00");
    expect(formatReminderPrice(32, "EUR")).toBe("€32.00");
    expect(formatReminderPrice(25, "USD", "мес")).toBe("$25.00/мес");
    expect(formatReminderPrice(7.5, "EUR", "мес")).toBe("€7.50/мес");
    expect(formatReminderPrice(null)).toBeNull();
  });
});

describe("currencyFromNotionNumberFormat", () => {
  it("maps Notion number formats to ISO codes", () => {
    expect(currencyFromNotionNumberFormat("euro")).toBe("EUR");
    expect(currencyFromNotionNumberFormat("dollar")).toBe("USD");
    expect(currencyFromNotionNumberFormat("number")).toBeNull();
  });
});
