'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { MandiBenchmarkResponse } from '@/types/database.types';
import { comparePriceToMandi } from '@/lib/agmarknet';

interface BenchmarkWidgetProps {
  cropName: string;
  pricePerQuintal: number;
  state?: string;
  className?: string;
}

export function BenchmarkWidget({
  cropName,
  pricePerQuintal,
  state,
  className = '',
}: BenchmarkWidgetProps) {
  const [data, setData] = useState<MandiBenchmarkResponse | null>(null);

  useEffect(() => {
    if (cropName) {
      const price = pricePerQuintal > 0 ? pricePerQuintal : 3500;
      const res = comparePriceToMandi(price, cropName, state);
      setData(res);
    }
  }, [cropName, pricePerQuintal, state]);

  if (!data) return null;

  const { benchmark, comparison } = data;
  const isCompetitive = comparison.sentiment === 'COMPETITIVE';
  const isPremium = comparison.sentiment === 'PREMIUM';

  return (
    <div
      className={`rounded-xl border border-[#D0EBD2] bg-[#F7FCF8] p-4.5 text-slate-800 shadow-xs transition-all ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E2ECE2] pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#5DAE2C]/20 text-[#0F4A29]">
            <Sparkles className="w-4 h-4 text-[#0F4A29]" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F4A29]">
              Agmarknet Mandi Price Benchmark
            </h4>
            <p className="text-[11px] text-slate-500">
              Benchmark Source: <span className="font-semibold text-slate-700">{benchmark.market_mandi}</span> ({benchmark.state})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#D0EBD2] text-[#0F4A29]">
          {benchmark.trend === 'UP' ? (
            <>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Bullish Trend (+3.2%)</span>
            </>
          ) : benchmark.trend === 'DOWN' ? (
            <>
              <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
              <span>Softening (-1.8%)</span>
            </>
          ) : (
            <>
              <Minus className="w-3.5 h-3.5 text-slate-500" />
              <span>Stable Index</span>
            </>
          )}
        </div>
      </div>

      {/* 3-Column Rates Display: Min | Modal | Max */}
      <div className="grid grid-cols-3 gap-2.5 mb-3.5">
        <div className="bg-white rounded-lg p-2.5 border border-slate-200 text-center">
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">Min Mandi Rate</span>
          <span className="text-sm font-bold text-slate-700">₹{benchmark.min_price.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-slate-400 block">/ Quintal</span>
        </div>

        <div className="bg-[#EBF7EC] rounded-lg p-2.5 border border-[#CDE9CE] text-center ring-1 ring-[#5DAE2C]/40">
          <span className="text-[10px] uppercase font-bold text-[#0F4A29] block">Modal (Market Avg)</span>
          <span className="text-base font-extrabold text-[#0F4A29]">
            ₹{benchmark.modal_price.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] font-medium text-emerald-700 block">/ Quintal</span>
        </div>

        <div className="bg-white rounded-lg p-2.5 border border-slate-200 text-center">
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">Max Mandi Rate</span>
          <span className="text-sm font-bold text-slate-700">₹{benchmark.max_price.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-slate-400 block">/ Quintal</span>
        </div>
      </div>

      {/* Comparison Analysis Bar */}
      {pricePerQuintal > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Your Quoted Lot Price:</span>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[#0F4A29] text-sm">
                ₹{pricePerQuintal.toLocaleString('en-IN')}/Q
              </span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                  isCompetitive
                    ? 'bg-emerald-100 text-emerald-800'
                    : isPremium
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {comparison.diff_from_modal >= 0 ? '+' : ''}
                {comparison.diff_from_modal} (
                {comparison.percentage_diff > 0 ? `+${comparison.percentage_diff}` : comparison.percentage_diff}%)
              </span>
            </div>
          </div>

          {/* Recommendation Box */}
          <div
            className={`p-2.5 rounded-lg text-xs leading-relaxed flex items-start gap-2 border ${
              isCompetitive
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : isPremium
                ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                : 'bg-[#EBF7EC] border-[#CDE9CE] text-[#0F4A29]'
            }`}
          >
            {isCompetitive ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : isPremium ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-[#0F4A29] shrink-0 mt-0.5" />
            )}
            <p>{comparison.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
