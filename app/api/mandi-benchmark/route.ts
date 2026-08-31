import { NextRequest, NextResponse } from 'next/server';
import { comparePriceToMandi, getMandiBenchmark } from '@/lib/agmarknet';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cropName = searchParams.get('crop') || 'Basmati Rice';
  const targetPriceStr = searchParams.get('price');
  const state = searchParams.get('state') || undefined;

  if (targetPriceStr) {
    const price = parseFloat(targetPriceStr);
    if (!isNaN(price) && price > 0) {
      const comparisonResult = comparePriceToMandi(price, cropName, state);
      return NextResponse.json(comparisonResult);
    }
  }

  const benchmark = getMandiBenchmark(cropName, state);
  return NextResponse.json({ benchmark });
}
