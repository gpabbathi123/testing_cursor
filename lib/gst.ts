/**
 * Shelf prices are GST-inclusive.
 * Assumption (India, apparel, from 22 Sep 2025): 5% when the
 * GST-inclusive price is ₹2,500 or below, otherwise 18%.
 * Stored money is integer paise.
 */
export const GST_THRESHOLD_PAISE = 250_000;

export type GstSplit = {
  rate: 5 | 18;
  taxablePaise: number;
  gstPaise: number;
};

export function splitGst(inclusivePaise: number): GstSplit {
  if (!Number.isInteger(inclusivePaise) || inclusivePaise < 0) {
    throw new Error("GST amount must be a non-negative integer paise value");
  }
  const rate: 5 | 18 = inclusivePaise <= GST_THRESHOLD_PAISE ? 5 : 18;
  const taxablePaise = Math.round((inclusivePaise * 100) / (100 + rate));
  return {
    rate,
    taxablePaise,
    gstPaise: inclusivePaise - taxablePaise,
  };
}

export function cartGst(lines: { pricePaise: number; qty: number }[]): GstSplit {
  return splitGst(lines.reduce((sum, line) => sum + line.pricePaise * line.qty, 0));
}
