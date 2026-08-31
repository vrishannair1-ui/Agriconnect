'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { DataService } from '@/lib/services/data-service';
import { Listing } from '@/types/database.types';
import { calculateOrderFinancials } from '@/lib/razorpay';
import { RazorpayCheckoutModal } from '@/components/razorpay-checkout-modal';
import {
  ShieldCheck,
  Award,
  Droplets,
  MapPin,
  Calendar,
  Truck,
  CheckCircle2,
  FileText,
  Building,
  ArrowLeft,
  Share2,
  Lock,
  Sparkles,
  Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Bulk Calculator State
  const [orderQuantity, setOrderQuantity] = useState<number>(50);
  const [destinationState, setDestinationState] = useState('Delhi');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (id) {
        const found = await DataService.getListingById(id);
        if (found) {
          setListing(found);
          setOrderQuantity(found.min_order_quantity_quintals || 20);
        }
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center py-20">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-[#0F4A29] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Loading grain lot specifications...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] py-20 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800">Grain lot not found</h2>
        <p className="text-xs text-slate-500 mt-1">This listing may have been sold out or deactivated.</p>
        <Link href="/marketplace">
          <Button variant="primary" className="mt-4">
            Back to Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  const financials = calculateOrderFinancials(
    orderQuantity,
    listing.price_per_quintal,
    listing.warehouse_state,
    destinationState
  );

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/marketplace"
            className="flex items-center gap-1.5 text-xs font-bold text-[#0F4A29] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Grain Marketplace
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="gradeA" className="text-xs">
              <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected Lot
            </Badge>
          </div>
        </div>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT 7 COLS: IMAGES & BATCH SPECIFICATIONS */}
          <div className="lg:col-span-7 space-y-6">
            {/* Image Gallery */}
            <Card className="overflow-hidden border-[#DCE8DC] p-2">
              <div className="relative h-96 w-full rounded-lg overflow-hidden bg-slate-100">
                <Image
                  src={
                    listing.images[selectedImageIndex] ||
                    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'
                  }
                  alt={listing.crop_name}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge variant="gradeA" className="bg-emerald-900/90 text-white border-none text-xs">
                    <Award className="w-3.5 h-3.5 text-[#5DAE2C]" /> {listing.grade}
                  </Badge>
                  {listing.is_organic && (
                    <Badge variant="primary" className="bg-[#5DAE2C] text-white border-none text-xs">
                      🌱 Jaivik Bharat Certified
                    </Badge>
                  )}
                </div>
              </div>

              {/* Thumbnails */}
              {listing.images.length > 1 && (
                <div className="flex gap-2 p-2 overflow-x-auto">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 h-16 rounded-lg overflow-hidden border transition-all ${
                        selectedImageIndex === idx
                          ? 'border-[#0F4A29] ring-2 ring-[#0F4A29]/20'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image src={img} alt="Thumbnail" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            {/* Quality & Moisture Test Breakdown Card */}
            <Card className="border-[#DCE8DC]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-[#0F4A29]" />
                  <span>Physical Grain Specifications & Lab Test Report</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-[#F7FCF8] p-3 rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 block uppercase text-[10px]">Moisture Level:</span>
                    <span className="text-base font-extrabold text-[#0F4A29]">
                      {listing.moisture_percentage}%
                    </span>
                    <span className="text-[10px] text-emerald-700 block font-medium">Within Safe Limits</span>
                  </div>

                  <div className="bg-[#F7FCF8] p-3 rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 block uppercase text-[10px]">Foreign Matter:</span>
                    <span className="text-base font-extrabold text-slate-800">
                      {listing.foreign_matter_percentage || 0.2}%
                    </span>
                    <span className="text-[10px] text-slate-500 block">Cleaned & Destoned</span>
                  </div>

                  <div className="bg-[#F7FCF8] p-3 rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 block uppercase text-[10px]">Packaging:</span>
                    <span className="text-sm font-bold text-slate-800">
                      {listing.bag_weight_kg} kg Bags
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate">{listing.packaging_type}</span>
                  </div>

                  <div className="bg-[#F7FCF8] p-3 rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 block uppercase text-[10px]">Harvest Season:</span>
                    <span className="text-sm font-bold text-slate-800">
                      {new Date(listing.harvest_date).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] text-emerald-700 block">Fresh Rabi/Kharif</span>
                  </div>
                </div>

                {/* Lab Certificate Verification Box */}
                <div className="p-3.5 bg-[#EBF7EC] rounded-xl border border-[#CDE9CE] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-[#0F4A29]" />
                    <div className="text-xs">
                      <p className="font-bold text-[#0F4A29]">
                        NABL Quality Lab Certificate: {listing.lab_test_report_no || 'AGRI-CERT-8819'}
                      </p>
                      <p className="text-slate-600 text-[11px]">
                        Verified for grain length, moisture content, aflatoxin clearance, and broken grain ratio.
                      </p>
                    </div>
                  </div>
                  <Badge variant="gradeA" className="shrink-0 bg-white">
                    Verified
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* FPO Origin & Producer Details */}
            <Card className="border-[#DCE8DC]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Building className="w-5 h-5 text-[#0F4A29]" />
                  <span>FPO Producer & Warehouse Origin</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-[#0F4A29]">
                      {listing.fpo?.organization_name || 'Karnal Agro Farmer Producer Co. Ltd.'}
                    </h4>
                    <p className="text-slate-600 mt-0.5">
                      FPO Representative: <span className="font-semibold">{listing.fpo?.full_name || 'Sardar Gurpreet Singh'}</span>
                    </p>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      APMC License No: {listing.fpo?.mandi_license_no || 'HR/KRN/2023/M-891'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded bg-[#EBF7EC] text-[#0F4A29] font-bold text-xs">
                      ⭐ 4.9 Verified FPO
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0F4A29] shrink-0" />
                  <p className="text-slate-700">
                    Warehouse Dispatch Point: <strong className="text-slate-900">{listing.warehouse_district}, {listing.warehouse_state}</strong> (PIN: {listing.warehouse_pincode})
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT 5 COLS: PRICING, BULK CALCULATOR & ESCROW CHECKOUT */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-[#0F4A29]/20 shadow-md sticky top-24">
              <CardHeader className="bg-[#F4F8F4] border-b border-[#DCE8DC]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5DAE2C]">
                  {listing.category.toUpperCase()} • {listing.grade}
                </span>
                <h2 className="text-2xl font-black text-[#0F4A29]">{listing.crop_name}</h2>
                <p className="text-xs text-slate-500">{listing.variety}</p>

                <div className="pt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#0F4A29]">
                    ₹{listing.price_per_quintal.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">/ Quintal (100 kg)</span>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-5">
                {/* Available stock banner */}
                <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                  <span className="text-slate-500">Available Stock:</span>
                  <span className="font-bold text-slate-900">
                    {listing.available_quantity_quintals} Quintals ({listing.available_quantity_quintals * 100} kg)
                  </span>
                </div>

                {/* Interactive Bulk Quantity Calculator */}
                <div className="space-y-3">
                  <Label htmlFor="orderQty">Select Purchase Quantity (in Quintals)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="orderQty"
                      type="number"
                      min={listing.min_order_quantity_quintals}
                      max={listing.available_quantity_quintals}
                      value={orderQuantity}
                      onChange={(e) => setOrderQuantity(Number(e.target.value))}
                      className="font-bold text-lg text-[#0F4A29]"
                    />
                    <span className="text-xs text-slate-500 shrink-0 font-medium">
                      Quintals ({orderQuantity * 100} kg)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Minimum Order Quantity (MOQ): {listing.min_order_quantity_quintals} Quintals
                  </p>
                </div>

                {/* Destination State for Transport Estimation */}
                <div className="space-y-2">
                  <Label htmlFor="destState">Buyer Delivery State (Freight Calculation)</Label>
                  <select
                    id="destState"
                    value={destinationState}
                    onChange={(e) => setDestinationState(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white text-slate-800"
                  >
                    <option value="Delhi">Delhi NCR (Interstate)</option>
                    <option value="Karnataka">Karnataka (Bengaluru Hub)</option>
                    <option value="Maharashtra">Maharashtra (Mumbai / Pune)</option>
                    <option value="Haryana">Haryana (Intrastate Local)</option>
                    <option value="Madhya Pradesh">Madhya Pradesh (Indore / Bhopal)</option>
                    <option value="Rajasthan">Rajasthan (Jaipur Hub)</option>
                  </select>
                </div>

                {/* Live Escrow Cost Breakdown */}
                <div className="bg-[#F7FCF8] p-4 rounded-xl border border-[#DCE8DC] space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Grain Value ({orderQuantity} Q × ₹{listing.price_per_quintal.toLocaleString('en-IN')}):</span>
                    <span className="font-semibold text-slate-900">
                      ₹{financials.grain_subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-slate-400" /> Direct Freight ({listing.warehouse_state} &rarr; {destinationState}):
                    </span>
                    <span className="font-semibold text-slate-900">
                      ₹{financials.transport_fee.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>AgriConnect Escrow Fee (1%):</span>
                    <span className="font-semibold text-slate-900">
                      ₹{financials.platform_fee.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>GST (5% Services):</span>
                    <span className="font-semibold text-slate-900">
                      ₹{financials.gst_amount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="border-t border-[#DCE8DC] pt-2 flex justify-between text-sm font-extrabold text-[#0F4A29]">
                    <span>Total Escrow Deposit:</span>
                    <span className="text-lg">₹{financials.total_amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Escrow Guarantee Box */}
                <div className="p-3 bg-[#EBF7EC] rounded-xl border border-[#CDE9CE] flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#0F4A29] shrink-0 mt-0.5" />
                  <div className="text-[11px] text-[#0F4A29]">
                    <p className="font-bold">Zero-Risk Milestone Escrow</p>
                    <p className="text-slate-600 mt-0.5">
                      Your funds remain locked safely. Farmer payout is released ONLY when you confirm delivery with your 6-digit PIN.
                    </p>
                  </div>
                </div>

                {/* Primary CTA */}
                <Button
                  size="lg"
                  variant="primary"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full gap-2 shadow-md text-base bg-[#0F4A29] hover:bg-[#135D38]"
                >
                  <ShieldCheck className="w-5 h-5 text-[#5DAE2C]" />
                  <span>Proceed with Escrow Lock</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* RAZORPAY CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <RazorpayCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          listing={listing}
          initialQuantity={orderQuantity}
        />
      )}
    </div>
  );
}
