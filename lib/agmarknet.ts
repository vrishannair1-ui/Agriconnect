import { MOCK_MANDI_BENCHMARKS } from '@/lib/store/mock-data';
import { MandiBenchmark, MandiBenchmarkResponse } from '@/types/database.types';

export const COMMODITY_MANDI_MAP: Record<
  string,
  { defaultVariety: string; defaultState: string; defaultMandi: string; category: any; min: number; modal: number; max: number }
> = {
  'Basmati Rice': {
    defaultVariety: 'Traditional 1121',
    defaultState: 'Haryana',
    defaultMandi: 'Karnal Mandi',
    category: 'rice',
    min: 4200,
    modal: 4550,
    max: 4900,
  },
  'Sona Masoori Rice': {
    defaultVariety: 'Raw Premium',
    defaultState: 'Andhra Pradesh',
    defaultMandi: 'Kurnool Mandi',
    category: 'rice',
    min: 3400,
    modal: 3650,
    max: 3900,
  },
  'Sharbati Wheat': {
    defaultVariety: 'MP Premium (C-306)',
    defaultState: 'Madhya Pradesh',
    defaultMandi: 'Sehore Mandi',
    category: 'wheat',
    min: 3100,
    modal: 3350,
    max: 3600,
  },
  'Lokwan Wheat': {
    defaultVariety: 'Grade 1',
    defaultState: 'Maharashtra',
    defaultMandi: 'Nashik Mandi',
    category: 'wheat',
    min: 2600,
    modal: 2850,
    max: 3050,
  },
  'Chana Dal (Bengal Gram)': {
    defaultVariety: 'Desi Bold',
    defaultState: 'Rajasthan',
    defaultMandi: 'Bikaner Mandi',
    category: 'pulses',
    min: 5400,
    modal: 5800,
    max: 6200,
  },
  'Toor / Arhar Dal': {
    defaultVariety: 'Goma Gold Fatka',
    defaultState: 'Maharashtra',
    defaultMandi: 'Latur Mandi',
    category: 'pulses',
    min: 8900,
    modal: 9400,
    max: 9900,
  },
  'Moong Whole (Green Gram)': {
    defaultVariety: 'Shiny Green',
    defaultState: 'Gujarat',
    defaultMandi: 'Rajkot Mandi',
    category: 'pulses',
    min: 7100,
    modal: 7550,
    max: 7900,
  },
  'Organic Ragi (Finger Millet)': {
    defaultVariety: 'GPU-28',
    defaultState: 'Karnataka',
    defaultMandi: 'Mandya Mandi',
    category: 'coarse_grains',
    min: 3300,
    modal: 3600,
    max: 3950,
  },
  'Yellow Maize / Corn': {
    defaultVariety: 'Poultry Grade',
    defaultState: 'Bihar',
    defaultMandi: 'Gulabbagh Mandi',
    category: 'coarse_grains',
    min: 2100,
    modal: 2300,
    max: 2450,
  },
};

export function getMandiBenchmark(cropName: string, state?: string): MandiBenchmark {
  const normalized = Object.keys(COMMODITY_MANDI_MAP).find(
    (k) => k.toLowerCase() === cropName.toLowerCase() || cropName.toLowerCase().includes(k.toLowerCase())
  );

  const matched = normalized ? COMMODITY_MANDI_MAP[normalized] : null;

  if (matched) {
    return {
      id: `bm-${Date.now()}`,
      commodity_name: normalized || cropName,
      category: matched.category,
      variety: matched.defaultVariety,
      state: state || matched.defaultState,
      market_mandi: matched.defaultMandi,
      min_price: matched.min,
      modal_price: matched.modal,
      max_price: matched.max,
      price_date: new Date().toISOString().split('T')[0],
      trend: 'UP',
    };
  }

  // Generic fallback if unknown
  return {
    id: `bm-gen-${Date.now()}`,
    commodity_name: cropName || 'General Grain',
    category: 'wheat',
    variety: 'Standard Grade',
    state: state || 'National Index',
    market_mandi: 'National APMC Weighted Average',
    min_price: 2800,
    modal_price: 3200,
    max_price: 3500,
    price_date: new Date().toISOString().split('T')[0],
    trend: 'STABLE',
  };
}

export function comparePriceToMandi(
  targetPrice: number,
  cropName: string,
  state?: string
): MandiBenchmarkResponse {
  const benchmark = getMandiBenchmark(cropName, state);
  const diff_from_modal = targetPrice - benchmark.modal_price;
  const percentage_diff = Number(((diff_from_modal / benchmark.modal_price) * 100).toFixed(1));

  let sentiment: 'COMPETITIVE' | 'AVERAGE' | 'PREMIUM' = 'AVERAGE';
  let recommendation = '';

  if (percentage_diff <= -3) {
    sentiment = 'COMPETITIVE';
    recommendation = `🔥 Highly Competitive! Your price is ${Math.abs(percentage_diff)}% below the ${benchmark.market_mandi} modal rate (₹${benchmark.modal_price.toLocaleString('en-IN')}/Q). Bulk buyers are likely to lock orders rapidly.`;
  } else if (percentage_diff >= 5) {
    sentiment = 'PREMIUM';
    recommendation = `⭐ Premium Pricing: Your quote is ${percentage_diff}% above the Mandi modal average. Ensure your Grade A quality certificates and moisture lab reports are highlighted to justify this price point.`;
  } else {
    sentiment = 'AVERAGE';
    recommendation = `✅ Market-Aligned: Your price of ₹${targetPrice.toLocaleString('en-IN')}/Q is right on par with current ${benchmark.market_mandi} rates (±${Math.abs(percentage_diff)}%). Optimal balance of margin and order velocity.`;
  }

  return {
    benchmark,
    comparison: {
      diff_from_modal,
      percentage_diff,
      sentiment,
      recommendation,
    },
  };
}
