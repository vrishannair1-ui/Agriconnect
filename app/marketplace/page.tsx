'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DataService, ListingFilterParams } from '@/lib/services/data-service';
import { Listing } from '@/types/database.types';
import { RazorpayCheckoutModal } from '@/components/razorpay-checkout-modal';
import {
  Search,
  Filter,
  SlidersHorizontal,
  MapPin,
  ShieldCheck,
  Award,
  Droplets,
  Package,
  ArrowUpDown,
  Sparkles,
  ShoppingBag,
  Info,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [maxMoisture, setMaxMoisture] = useState<number>(15);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [organicOnly, setOrganicOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'qty_desc'>('newest');

  // Checkout modal
  const [selectedListingForCheckout, setSelectedListingForCheckout] = useState<Listing | null>(null);

  const categories = [
    { id: 'all', label: 'All Commodities', icon: '🌾' },
    { id: 'rice', label: 'Basmati & Rice', icon: '🍚' },
    { id: 'wheat', label: 'Sharbati & Wheat', icon: '🌾' },
    { id: 'pulses', label: 'Pulses & Dal', icon: '🍲' },
    { id: 'coarse_grains', label: 'Millets & Ragi', icon: '🥣' },
  ];

  const states = ['all', 'Haryana', 'Madhya Pradesh', 'Maharashtra', 'Karnataka', 'Rajasthan', 'Gujarat', 'Andhra Pradesh'];

  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const filterParams: ListingFilterParams = {
        category: selectedCategory,
        search,
        grade: selectedGrade,
        maxMoisture,
        maxPrice,
        state: selectedState,
        organicOnly,
        sortBy,
      };
      const data = await DataService.getListings(filterParams);
      setListings(data);
    } catch (err) {
      console.error('Error fetching listings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, selectedGrade, selectedState, maxMoisture, maxPrice, organicOnly, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedGrade('all');
    setSelectedState('all');
    setMaxMoisture(15);
    setMaxPrice(10000);
    setOrganicOnly(false);
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] pb-16">
      {/* Top Banner Header */}
      <div className="bg-[#0F4A29] text-white py-10 px-4 sm:px-6 lg:px-8 shadow-inner border-b border-[#135D38]">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#135D38] border border-[#5DAE2C]/30 text-xs font-semibold text-emerald-200 mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5DAE2C]" />
                <span>100% Escrow Secured • Direct Farmgate Origin</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                Bulk Grain Marketplace
              </h1>
              <p className="text-sm text-emerald-100/80 max-w-2xl mt-1">
                Source verified, moisture-tested non-perishable grains directly from Farmer Producer Organizations (FPOs). Lock payments in escrow with zero middleman markup.
              </p>
            </div>

            {/* Live stats */}
            <div className="flex items-center gap-3 text-xs bg-[#135D38]/80 p-3.5 rounded-xl border border-emerald-500/20 backdrop-blur-xs">
              <div className="text-center px-2">
                <span className="text-lg font-black text-white block">
                  {listings.reduce((acc, l) => acc + l.available_quantity_quintals, 0)} Q
                </span>
                <span className="text-emerald-200 text-[10px]">Verified Stock Available</span>
              </div>
              <div className="h-8 w-px bg-emerald-700"></div>
              <div className="text-center px-2">
                <span className="text-lg font-black text-[#5DAE2C] block">0%</span>
                <span className="text-emerald-200 text-[10px]">Buyer Commission</span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-3xl pt-2">
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by grain (Basmati, Sharbati Wheat, Toor Dal), variety, or FPO..."
                className="w-full h-13 pl-12 pr-28 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#5DAE2C] shadow-lg"
              />
              <Button
                type="submit"
                variant="accent"
                className="absolute right-2 h-9 px-4 text-xs font-bold shadow-xs"
              >
                Search Grains
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="bg-white border-b border-[#DCE8DC] sticky top-20 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#0F4A29] text-white shadow-sm'
                  : 'bg-[#F4F8F4] text-slate-700 hover:bg-[#EBF7EC] hover:text-[#0F4A29] border border-[#DCE8DC]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Layout (Sidebar Filters + Listings Grid) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* FILTER SIDEBAR */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-[#DCE8DC] p-5 shadow-xs sticky top-36">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#0F4A29]" />
                  <h3 className="font-bold text-sm text-[#0F4A29]">Refine Lots</h3>
                </div>
                <button
                  onClick={resetFilters}
                  className="text-xs text-slate-500 hover:text-[#0F4A29] underline"
                >
                  Reset All
                </button>
              </div>

              {/* Quality Grade Filter */}
              <div className="space-y-2 pt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Quality Grade Standard
                </label>
                <div className="space-y-1.5">
                  {['all', 'Grade A', 'Grade B', 'Fair Average Quality (FAQ)'].map((g) => (
                    <label
                      key={g}
                      className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-[#0F4A29]"
                    >
                      <input
                        type="radio"
                        name="gradeFilter"
                        checked={selectedGrade === g}
                        onChange={() => setSelectedGrade(g)}
                        className="accent-[#0F4A29]"
                      />
                      <span>{g === 'all' ? 'All Grades' : g}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Maximum Moisture Level Slider */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <Slider
                  label="Max Moisture Content"
                  valueDisplay={`≤ ${maxMoisture}%`}
                  min={9}
                  max={15}
                  step={0.5}
                  value={maxMoisture}
                  onChange={(e) => setMaxMoisture(parseFloat(e.target.value))}
                />
                <p className="text-[11px] text-slate-400">
                  Filters out lots above {maxMoisture}% moisture.
                </p>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <Slider
                  label="Max Price per Quintal"
                  valueDisplay={`≤ ₹${maxPrice.toLocaleString('en-IN')}`}
                  min={2000}
                  max={10000}
                  step={200}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                />
              </div>

              {/* State Origin Dropdown */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  FPO Origin State
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-800 focus:ring-1 focus:ring-[#0F4A29]"
                >
                  {states.map((st) => (
                    <option key={st} value={st}>
                      {st === 'all' ? 'All Indian States' : st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Organic Only Checkbox */}
              <div className="pt-4 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={organicOnly}
                    onChange={(e) => setOrganicOnly(e.target.checked)}
                    className="accent-[#0F4A29] rounded"
                  />
                  <span>🌱 Jaivik / Organic Certified Only</span>
                </label>
              </div>
            </Card>
          </div>

          {/* LISTINGS GRID */}
          <div className="lg:col-span-3 space-y-6">
            {/* Toolbar (Count & Sorting) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#DCE8DC]">
              <p className="text-xs text-slate-600">
                Showing <strong className="text-[#0F4A29]">{listings.length} verified grain lots</strong> matching criteria
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-xs font-semibold rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white text-[#0F4A29]"
                >
                  <option value="newest">Latest Harvest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="qty_desc">Available Stock (Highest)</option>
                </select>
              </div>
            </div>

            {/* Empty State */}
            {!isLoading && listings.length === 0 && (
              <div className="bg-white rounded-2xl border border-[#DCE8DC] p-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#EBF7EC] text-[#0F4A29] flex items-center justify-center mx-auto">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#0F4A29]">No matching grain lots found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try adjusting your moisture threshold, commodity filters, or search query.
                </p>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              </div>
            )}

            {/* Grid of Listings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {listings.map((lot) => (
                <Card
                  key={lot.id}
                  className="overflow-hidden border-[#DCE8DC] hover:border-[#0F4A29] hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    {/* Image Header with Badges */}
                    <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                      <Image
                        src={lot.images[0] || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'}
                        alt={lot.crop_name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <Badge
                          variant={lot.grade === 'Grade A' ? 'gradeA' : 'gradeB'}
                          className="shadow-sm"
                        >
                          <Award className="w-3 h-3" /> {lot.grade}
                        </Badge>
                        {lot.is_organic && (
                          <Badge variant="primary" className="bg-[#5DAE2C] text-white border-none shadow-sm">
                            🌱 Organic
                          </Badge>
                        )}
                      </div>

                      {/* Moisture Badge on image */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-xs font-semibold">
                        <Droplets className="w-3.5 h-3.5 text-[#5DAE2C]" />
                        <span>{lot.moisture_percentage}% Moisture</span>
                      </div>

                      {/* Location Badge */}
                      <div className="absolute bottom-3 right-3 text-white text-xs font-medium flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded">
                        <MapPin className="w-3 h-3 text-emerald-300" />
                        <span>{lot.warehouse_district}, {lot.warehouse_state}</span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5DAE2C]">
                          {lot.category.replace('_', ' ')}
                        </span>
                        <Link href={`/marketplace/${lot.id}`}>
                          <h3 className="text-lg font-bold text-[#0F4A29] group-hover:text-[#135D38] transition-colors line-clamp-1">
                            {lot.crop_name}
                          </h3>
                        </Link>
                        <p className="text-xs text-slate-500 line-clamp-1">{lot.variety}</p>
                      </div>

                      {/* FPO Org & Mandi benchmark tag */}
                      <div className="p-2.5 rounded-lg bg-[#F4F8F4] border border-[#DCE8DC] text-xs space-y-1">
                        <div className="flex justify-between items-center text-slate-700">
                          <span className="text-[11px] text-slate-500">Seller:</span>
                          <span className="font-semibold truncate max-w-[170px]">
                            {lot.fpo?.organization_name || 'Verified FPO Producer'}
                          </span>
                        </div>
                        {lot.benchmark_mandi_price && (
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-slate-500">Agmarknet Index:</span>
                            <span className="font-bold text-slate-700">
                              ₹{lot.benchmark_mandi_price.toLocaleString('en-IN')}/Q
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Stock & MOQ metrics */}
                      <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase">Available Stock:</span>
                          <span className="font-bold text-slate-800">
                            {lot.available_quantity_quintals} Quintals
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase">Minimum Order:</span>
                          <span className="font-bold text-slate-800">
                            {lot.min_order_quantity_quintals} Q ({lot.min_order_quantity_quintals * 100} kg)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">Lot Price</span>
                      <span className="text-xl font-black text-[#0F4A29]">
                        ₹{lot.price_per_quintal.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal"> / Quintal</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/marketplace/${lot.id}`}>
                        <Button variant="outline" size="sm" className="text-xs">
                          Specs
                        </Button>
                      </Link>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setSelectedListingForCheckout(lot)}
                        className="text-xs gap-1.5 shadow-xs bg-[#0F4A29] hover:bg-[#135D38]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#5DAE2C]" />
                        <span>Escrow Order</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RAZORPAY ESCROW CHECKOUT MODAL */}
      {selectedListingForCheckout && (
        <RazorpayCheckoutModal
          isOpen={!!selectedListingForCheckout}
          onClose={() => setSelectedListingForCheckout(null)}
          listing={selectedListingForCheckout}
          initialQuantity={selectedListingForCheckout.min_order_quantity_quintals}
        />
      )}
    </div>
  );
}
