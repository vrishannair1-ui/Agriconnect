'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DataService } from '@/lib/services/data-service';
import { Listing } from '@/types/database.types';
import { useRole } from '@/components/role-context';
import { RazorpayCheckoutModal } from '@/components/razorpay-checkout-modal';
import { MOCK_MANDI_BENCHMARKS } from '@/lib/store/mock-data';
import {
  ShieldCheck,
  Sprout,
  ShoppingBag,
  PlusCircle,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Lock,
  Truck,
  Building2,
  ChevronRight,
  Search,
  FileText,
  BadgeCheck,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  MapPin,
  Scale,
  Package,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function HomePage() {
  const router = useRouter();
  const { currentRole, switchRole } = useRole();
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [selectedLotForCheckout, setSelectedLotForCheckout] = useState<Listing | null>(null);

  // Quick Hero Search Filter States
  const [searchCrop, setSearchCrop] = useState('');
  const [searchState, setSearchState] = useState('');
  const [searchGrade, setSearchGrade] = useState('');

  // Mandi Table Category Filter
  const [mandiFilter, setMandiFilter] = useState<'all' | 'cereals' | 'pulses' | 'oilseeds'>('all');

  useEffect(() => {
    async function loadFeatured() {
      const data = await DataService.getListings();
      setFeaturedListings(data.slice(0, 4));
    }
    loadFeatured();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCrop) params.set('search', searchCrop);
    if (searchState) params.set('state', searchState);
    if (searchGrade) params.set('grade', searchGrade);
    router.push(`/marketplace?${params.toString()}`);
  };

  const filteredMandiBenchmarks = MOCK_MANDI_BENCHMARKS.filter((bm) => {
    if (mandiFilter === 'all') return true;
    if (mandiFilter === 'cereals') return bm.category === 'wheat' || bm.category === 'rice' || bm.category === 'coarse_grains';
    if (mandiFilter === 'pulses') return bm.category === 'pulses';
    if (mandiFilter === 'oilseeds') return bm.category === 'oilseeds';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-slate-900">
      {/* 1. HERO SECTION: Split Hero with Warm Natural Atmosphere & Consignment Showcase */}
      <section className="border-b border-[#E2ECE2] bg-gradient-to-b from-[#F2F7F2] via-[#F8FAF8] to-white pt-10 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Columns: Value Prop & Search Console */}
            <div className="lg:col-span-7 space-y-6">
              {/* Header Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#D5EBD7] text-xs font-semibold text-[#0F4A29] shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
                <span>National Farm-to-Buyer Trade Network • APMC & e-NAM Aligned</span>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F2417] tracking-tight leading-[1.15]">
                  Institutional Grain Procurement & Direct FPO Trade
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                  Source verified commercial grain lots directly from 180+ Farmer Producer Organizations. Assayed moisture & quality metrics, live Agmarknet APMC mandi benchmarking, and delivery-secured bank escrow.
                </p>
              </div>

              {/* Elevated Quick Commodity Search & Filter Bar */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#DCEADC] shadow-sm space-y-3">
                <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                  {/* Commodity Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Commodity
                    </label>
                    <select
                      value={searchCrop}
                      onChange={(e) => setSearchCrop(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F4A29]"
                    >
                      <option value="">All Commodities</option>
                      <option value="Wheat">Wheat (Sharbati / Mill Grade)</option>
                      <option value="Basmati Rice">Basmati Rice (1121 / Pusa)</option>
                      <option value="Soyabean">Soyabean (Yellow Bold)</option>
                      <option value="Mustard">Mustard Seeds (Black Bold)</option>
                      <option value="Chana">Chana Dal (Desi / Kabuli)</option>
                      <option value="Toor">Toor / Arhar Dal</option>
                      <option value="Maize">Yellow Maize (Corn)</option>
                    </select>
                  </div>

                  {/* State / Region Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      State / Mandi Hub
                    </label>
                    <select
                      value={searchState}
                      onChange={(e) => setSearchState(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F4A29]"
                    >
                      <option value="">All Regions (Pan-India)</option>
                      <option value="Haryana">Haryana (Karnal, Kurukshetra)</option>
                      <option value="Punjab">Punjab (Ludhiana, Khanna)</option>
                      <option value="Madhya Pradesh">Madhya Pradesh (Sehore, Indore)</option>
                      <option value="Maharashtra">Maharashtra (Latur, Nashik)</option>
                      <option value="Rajasthan">Rajasthan (Bikaner, Kota)</option>
                      <option value="Gujarat">Gujarat (Rajkot, Gondal)</option>
                    </select>
                  </div>

                  {/* Quality Grade */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Quality Grade
                    </label>
                    <select
                      value={searchGrade}
                      onChange={(e) => setSearchGrade(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F4A29]"
                    >
                      <option value="">All Commercial Grades</option>
                      <option value="GRADE_A">Grade A (Premium / Export)</option>
                      <option value="GRADE_B">Grade B (Standard Mill Quality)</option>
                      <option value="FAQ">FAQ (Fair Average Quality)</option>
                    </select>
                  </div>

                  {/* Submit CTA */}
                  <div>
                    <Button
                      type="submit"
                      size="md"
                      variant="primary"
                      className="w-full h-11 gap-2 font-semibold text-sm bg-[#0F4A29] hover:bg-[#135D38] cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                      <span>Search Lots</span>
                    </Button>
                  </div>
                </form>

                {/* Fast Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 font-medium">Trending:</span>
                  {[
                    { label: 'Sharbati Wheat', crop: 'Wheat' },
                    { label: 'Basmati 1121', crop: 'Basmati' },
                    { label: 'Yellow Soyabean', crop: 'Soyabean' },
                    { label: 'Mustard Seeds', crop: 'Mustard' },
                    { label: 'Latur Toor Dal', crop: 'Toor' },
                  ].map((pill) => (
                    <button
                      key={pill.label}
                      type="button"
                      onClick={() => {
                        setSearchCrop(pill.crop);
                        router.push(`/marketplace?search=${encodeURIComponent(pill.crop)}`);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#F8FAF8] border border-slate-200 text-slate-700 hover:border-[#0F4A29] hover:text-[#0F4A29] transition-colors cursor-pointer"
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trust Credentials Strip */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" /> APMC Mandi Aligned
                </span>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <BadgeCheck className="w-4 h-4 text-[#16A34A]" /> FSSAI Assayed Lots
                </span>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Lock className="w-4 h-4 text-[#16A34A]" /> 100% Escrow Custody
                </span>
              </div>
            </div>

            {/* Right 5 Columns: Live Assayed Consignment Showcase Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-[#DCE8DC] p-5 shadow-lg space-y-4 relative">
                {/* Header Badge */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse"></span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F4A29]">
                      Live Assayed Consignment
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-800 bg-[#EBF7EC] px-2.5 py-0.5 rounded-full border border-[#D5EBD7]">
                    APMC Benchmark Aligned
                  </span>
                </div>

                {/* Grain Photography Box */}
                <div className="relative h-44 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
                  <Image
                    src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80"
                    alt="Golden Sharbati Wheat Harvest Lot"
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-[#5DAE2C]" />
                    <span>Grade A Export Certified</span>
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-xs text-[#0F4A29] px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                    120 Quintals Stock
                  </div>
                </div>

                {/* Consignment Specs */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        Sharbati Wheat (Sehore Bold)
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Karnal Agro Producer Co. • Silo Hub, GT Road</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-[#0F4A29] block">
                        ₹3,150<span className="text-xs font-normal text-slate-500">/Q</span>
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        -₹130 vs Mandi
                      </span>
                    </div>
                  </div>

                  {/* Quality Assay Parameter Badges */}
                  <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                    <div className="p-2 rounded-xl bg-[#F7FAF7] border border-[#E2ECE2]">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Moisture</span>
                      <span className="text-xs font-bold text-slate-800">11.2%</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F7FAF7] border border-[#E2ECE2]">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Foreign Matter</span>
                      <span className="text-xs font-bold text-slate-800">&lt; 0.8%</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F7FAF7] border border-[#E2ECE2]">
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Packaging</span>
                      <span className="text-xs font-bold text-slate-800">50kg Jute</span>
                    </div>
                  </div>

                  {/* Escrow Guarantee Pill */}
                  <div className="p-2.5 rounded-xl bg-[#F4F8F4] border border-[#D5EBD7] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Lock className="w-4 h-4 text-[#16A34A] shrink-0" />
                      <span className="text-[11px] font-medium">100% Escrow Secured (T+0 Delivery Payout)</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#0F4A29] uppercase">Verified</span>
                  </div>
                </div>

                {/* Direct Order CTA */}
                <div className="pt-1">
                  <Button
                    size="md"
                    variant="primary"
                    onClick={() => {
                      if (featuredListings.length > 0) {
                        setSelectedLotForCheckout(featuredListings[0]);
                      } else {
                        router.push('/marketplace');
                      }
                    }}
                    className="w-full gap-2 font-bold text-sm bg-[#0F4A29] hover:bg-[#135D38] shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#5DAE2C]" />
                    <span>Direct Escrow Order for this Lot</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Operational Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10">
            <div className="p-4 rounded-xl bg-white border border-[#E2ECE2] shadow-2xs">
              <span className="text-2xl font-extrabold text-[#0F4A29] block">180+</span>
              <span className="text-xs text-slate-600 font-medium">APMC Mandis Benchmarked Daily</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#E2ECE2] shadow-2xs">
              <span className="text-2xl font-extrabold text-[#0F4A29] block">100%</span>
              <span className="text-xs text-slate-600 font-medium">Escrow Protected Funds</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#E2ECE2] shadow-2xs">
              <span className="text-2xl font-extrabold text-[#0F4A29] block">12,400+</span>
              <span className="text-xs text-slate-600 font-medium">Collective Farmers in FPOs</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#E2ECE2] shadow-2xs">
              <span className="text-2xl font-extrabold text-[#0F4A29] block">T+0</span>
              <span className="text-xs text-slate-600 font-medium">Payout upon Delivery Sign-off</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE AGMARKNET MANDI RATES TABLE: Data-Dense Market Intelligence */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#16A34A]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F4A29]">
                Live Market Intelligence
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#0F2417]">
              Agmarknet APMC Mandi Benchmark Rates
            </h2>
            <p className="text-xs text-slate-500">
              Government Mandi modal prices updated today for major agricultural trading centers.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-lg border border-slate-200 text-xs">
            {[
              { key: 'all', label: 'All Crops' },
              { key: 'cereals', label: 'Cereals & Grains' },
              { key: 'pulses', label: 'Pulses & Dal' },
              { key: 'oilseeds', label: 'Oilseeds' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMandiFilter(tab.key as any)}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                  mandiFilter === tab.key
                    ? 'bg-[#0F4A29] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mandi Benchmark Table */}
        <div className="bg-white rounded-xl border border-[#E2ECE2] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAF8] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Commodity & Variety</th>
                  <th className="py-3 px-4 font-bold">APMC Mandi</th>
                  <th className="py-3 px-4 font-bold">State</th>
                  <th className="py-3 px-4 font-bold text-right">Min Rate</th>
                  <th className="py-3 px-4 font-bold text-right">Modal Rate</th>
                  <th className="py-3 px-4 font-bold text-right">Max Rate</th>
                  <th className="py-3 px-4 font-bold text-center">24h Trend</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMandiBenchmarks.slice(0, 6).map((bm) => (
                  <tr key={bm.id} className="hover:bg-[#F7FAF7] transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div>{bm.commodity_name}</div>
                      <div className="text-[10px] font-normal text-slate-500">{bm.variety}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{bm.market_mandi}</td>
                    <td className="py-3 px-4 text-slate-500">{bm.state}</td>
                    <td className="py-3 px-4 text-right text-slate-600 font-mono">
                      ₹{bm.min_price.toLocaleString('en-IN')}/Q
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#0F4A29] font-mono text-sm">
                      ₹{bm.modal_price.toLocaleString('en-IN')}/Q
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600 font-mono">
                      ₹{bm.max_price.toLocaleString('en-IN')}/Q
                    </td>
                    <td className="py-3 px-4 text-center">
                      {bm.trend === 'UP' ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <ArrowUpRight className="w-3 h-3" /> +2.4%
                        </span>
                      ) : bm.trend === 'DOWN' ? (
                        <span className="inline-flex items-center gap-0.5 text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <ArrowDownRight className="w-3 h-3" /> -1.8%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          <Minus className="w-3 h-3" /> Stable
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/marketplace?search=${encodeURIComponent(bm.commodity_name.split(' ')[0])}`}>
                        <span className="text-[11px] font-bold text-[#0F4A29] hover:underline inline-flex items-center gap-1">
                          View Lots <ArrowRight className="w-3 h-3" />
                        </span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. FEATURED VERIFIED LOTS: Clean Real-World Commodity Grid */}
      <section className="bg-white border-y border-[#E2ECE2] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A] uppercase tracking-wider mb-1">
                <BadgeCheck className="w-4 h-4" />
                <span>Assayed & Ready for Dispatch</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2417]">
                Featured Commercial Grain Lots
              </h2>
            </div>
            <Link href="/marketplace">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
                <span>View Full Marketplace Catalog</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredListings.map((lot) => (
              <Card
                key={lot.id}
                className="border-[#DCE8DC] hover:border-[#0F4A29] transition-all overflow-hidden shadow-2xs flex flex-col justify-between group bg-white"
              >
                <div>
                  {/* Lot Image with clean badges */}
                  <div className="relative h-44 w-full bg-slate-100">
                    <Image
                      src={lot.images[0] || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'}
                      alt={lot.crop_name}
                      fill
                      className="object-cover group-hover:scale-102 transition-transform duration-200"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <Badge variant="gradeA" className="text-[10px] shadow-2xs font-semibold">
                        {lot.grade.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded text-[10px] font-medium">
                      {lot.moisture_percentage}% Moisture
                    </div>
                  </div>

                  {/* Lot Details */}
                  <div className="p-4 space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#16A34A] block">
                        {lot.category.replace('_', ' ')}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-[#0F4A29]">
                        {lot.crop_name}
                      </h3>
                      <p className="text-slate-500 text-[11px] line-clamp-1">{lot.variety}</p>
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-600 border-t border-slate-100 pt-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{lot.warehouse_district}, {lot.warehouse_state}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Stock: {lot.available_quantity_quintals} Quintals</span>
                      </div>
                    </div>

                    {/* Price Block */}
                    <div className="pt-2 flex justify-between items-baseline border-t border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 block font-medium">Farmgate Rate</span>
                        <span className="font-black text-lg text-[#0F4A29]">
                          ₹{lot.price_per_quintal.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] text-slate-500"> / Quintal</span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        APMC Verified
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action */}
                <div className="p-4 pt-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSelectedLotForCheckout(lot)}
                    className="w-full gap-1.5 text-xs font-semibold bg-[#0F4A29] hover:bg-[#135D38] cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#5DAE2C]" />
                    <span>Direct Escrow Order</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ESCROW TRADE FRAMEWORK: Practical B2B Lifecycle */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F4A29] uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Risk-Free Settlement Process</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2417]">
            How AgriConnect Protects Agricultural Trade
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            A milestone-based framework safeguarding bulk buyers against quality discrepancies and ensuring farmer collectives receive guaranteed payment upon delivery sign-off.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Assayed Lot Selection',
              desc: 'Inspect certified laboratory parameters (moisture %, foreign matter, grain size) and live Mandi benchmark rates.',
              icon: FileText,
            },
            {
              step: '02',
              title: 'Milestone Escrow Custody',
              desc: 'Buyer deposits order funds into secure escrow custody via Razorpay/Bank transfer prior to consignment loading.',
              icon: Lock,
            },
            {
              step: '03',
              title: 'Tracked Dispatch & e-Way Bill',
              desc: 'FPO packs produce into standardized 50kg bags and dispatches with verified weighment receipts and GST e-Way bills.',
              icon: Truck,
            },
            {
              step: '04',
              title: 'Warehouse Sign-off & Payout',
              desc: 'Buyer verifies weight & moisture at arrival, enters 6-digit confirmation PIN. Funds disburse immediately to Farmer bank account.',
              icon: CheckCircle2,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl p-5 border border-[#E2ECE2] shadow-2xs space-y-3 relative hover:border-[#0F4A29] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#EBF7EC] text-[#0F4A29] flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-300">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. PERSONA TESTBENCH: Clean Functional Persona Switcher */}
      <section className="bg-[#F7FAF7] border-t border-[#E2ECE2] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F2417]">
                Test All Operational Roles
              </h2>
              <p className="text-xs text-slate-500">
                Switch personas to test buyer procurement, FPO inventory listing, or escrow oversight.
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#0F4A29] bg-[#EBF7EC] px-3 py-1 rounded-full border border-[#D5EBD7] self-start sm:self-auto">
              Current Active: {currentRole.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Buyer Persona */}
            <div className="bg-white rounded-xl p-5 border border-[#DCE8DC] space-y-4 hover:border-[#0F4A29] transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Bulk Grain Buyer</h3>
                  <p className="text-[11px] text-slate-500">Retailers, Millers & Exporters</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter verified lots, calculate freight, simulate Razorpay escrow lock, and sign off deliveries with 6-digit confirmation codes.
              </p>
              <Link href="/marketplace">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => switchRole('bulk_buyer')}
                  className="w-full gap-1.5 text-xs font-semibold cursor-pointer"
                >
                  <span>Launch as Bulk Buyer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            {/* Farmer/FPO Persona */}
            <div className="bg-white rounded-xl p-5 border border-[#5DAE2C] ring-1 ring-[#5DAE2C]/30 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EBF7EC] text-[#0F4A29] flex items-center justify-center font-bold">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F4A29]">Farmer / FPO Manager</h3>
                  <p className="text-[11px] text-emerald-700 font-medium">Producer Collectives</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                List grain lots with Mandi benchmark pricing, upload produce photos, dispatch freight, and receive instant direct-bank payouts.
              </p>
              <Link href="/dashboard/fpo/new-listing">
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => switchRole('farmer_fpo')}
                  className="w-full gap-1.5 text-xs font-bold bg-[#5DAE2C] hover:bg-[#4C9123] text-white cursor-pointer"
                >
                  <span>Post Lot as FPO</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            {/* Platform Admin Persona */}
            <div className="bg-white rounded-xl p-5 border border-[#DCE8DC] space-y-4 hover:border-[#0F4A29] transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-900 text-emerald-100 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Escrow Audit Officer</h3>
                  <p className="text-[11px] text-slate-500">Platform Custody Oversight</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Inspect national escrow accounts, audit transaction ledger states, approve manual releases, and review dispute settlements.
              </p>
              <Link href="/admin/escrow">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => switchRole('platform_admin')}
                  className="w-full gap-1.5 text-xs font-semibold cursor-pointer"
                >
                  <span>Open Admin Ledger</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* RAZORPAY CHECKOUT MODAL */}
      {selectedLotForCheckout && (
        <RazorpayCheckoutModal
          isOpen={!!selectedLotForCheckout}
          onClose={() => setSelectedLotForCheckout(null)}
          listing={selectedLotForCheckout}
          initialQuantity={selectedLotForCheckout.min_order_quantity_quintals}
        />
      )}
    </div>
  );
}

