'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRole } from '@/components/role-context';
import { DataService } from '@/lib/services/data-service';
import { BenchmarkWidget } from '@/components/benchmark-widget';
import { ProducePhotoUploader } from '@/components/produce-photo-uploader';
import { CropCategory, GrainGrade } from '@/types/database.types';
import { COMMODITY_MANDI_MAP } from '@/lib/agmarknet';
import {
  Sprout,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Calendar,
  MapPin,
  Scale,
  Droplets,
  Package,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function NewListingPage() {
  const router = useRouter();
  const { currentProfile, currentRole, switchRole } = useRole();

  // Multi-step form step (1: Crop & Grade, 2: Moisture & Specs, 3: Pricing & Quantity, 4: Logistics & Images)
  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [cropName, setCropName] = useState('Basmati Rice');
  const [category, setCategory] = useState<CropCategory>('rice');
  const [variety, setVariety] = useState('Traditional 1121 Pusa Extra Long');
  const [grade, setGrade] = useState<GrainGrade>('Grade A');
  const [moisture, setMoisture] = useState<number>(11.5);
  const [foreignMatter, setForeignMatter] = useState<number>(0.2);
  const [bagWeight, setBagWeight] = useState<number>(50);
  const [packagingType, setPackagingType] = useState('Double Stitched Jute Bags (50kg)');
  const [totalQuantity, setTotalQuantity] = useState<number>(500);
  const [minOrderQty, setMinOrderQty] = useState<number>(25);
  const [pricePerQuintal, setPricePerQuintal] = useState<number>(4550);
  const [harvestDate, setHarvestDate] = useState('2026-01-20');
  const [warehouseState, setWarehouseState] = useState(currentProfile.state || 'Haryana');
  const [warehouseDistrict, setWarehouseDistrict] = useState(currentProfile.district || 'Karnal');
  const [warehousePincode, setWarehousePincode] = useState(currentProfile.pincode || '132001');
  const [isOrganic, setIsOrganic] = useState<boolean>(false);
  const [images, setImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80',
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [createdLotId, setCreatedLotId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Automatically update crop variety and category when selecting predefined commodities
  const handleCropChange = (selectedCrop: string) => {
    setCropName(selectedCrop);
    const mapped = COMMODITY_MANDI_MAP[selectedCrop];
    if (mapped) {
      setCategory(mapped.category);
      setVariety(mapped.defaultVariety);
      setPricePerQuintal(mapped.modal);
    }
  };

  const handleNextStep = () => {
    setFormError(null);
    if (currentStep === 1) {
      if (!cropName || !variety) {
        setFormError('Please select commodity and specify grain variety.');
        return;
      }
    } else if (currentStep === 2) {
      if (moisture <= 0 || moisture > 25) {
        setFormError('Please enter a valid grain moisture percentage (typically 8% - 15%).');
        return;
      }
    } else if (currentStep === 3) {
      if (totalQuantity <= 0) {
        setFormError('Total quantity must be greater than 0 Quintals.');
        return;
      }
      if (pricePerQuintal <= 0) {
        setFormError('Price per Quintal must be a positive amount.');
        return;
      }
      if (minOrderQty > totalQuantity) {
        setFormError('Minimum Order Quantity cannot exceed Total Quantity.');
        return;
      }
    }
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const handlePrevStep = () => {
    setFormError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmitListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      // Create listing via DataService
      const newListing = await DataService.createListing({
        fpo_id: currentProfile.id,
        fpo: currentProfile,
        crop_name: cropName,
        category,
        variety,
        grade,
        moisture_percentage: moisture,
        foreign_matter_percentage: foreignMatter,
        bag_weight_kg: bagWeight,
        packaging_type: packagingType,
        total_quantity_quintals: totalQuantity,
        price_per_quintal: pricePerQuintal,
        min_order_quantity_quintals: minOrderQty,
        benchmark_mandi_price: pricePerQuintal,
        mandi_benchmark_source: `${warehouseDistrict} APMC Live Agmarknet Index`,
        harvest_date: harvestDate,
        warehouse_state: warehouseState,
        warehouse_district: warehouseDistrict,
        warehouse_pincode: warehousePincode,
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80'],
        is_organic: isOrganic,
        is_active: true,
        lab_test_report_no: `LAB-${warehouseDistrict.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      });

      setCreatedLotId(newListing.id);
      setSubmitSuccess(true);

      // Celebration Confetti
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 90,
            spread: 70,
            origin: { y: 0.6 },
          });
        });
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to create grain listing');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Role Switcher Banner if not currently on FPO role */}
        {currentRole !== 'farmer_fpo' && (
          <div className="bg-[#EBF7EC] border border-[#CDE9CE] rounded-xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#0F4A29]">
              <Sprout className="w-4 h-4 text-[#5DAE2C]" />
              <span>
                You are currently viewing as <strong>{currentProfile.full_name} ({currentRole})</strong>.
                Switch to <strong>Farmer / FPO</strong> persona for full listing authorization?
              </span>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => switchRole('farmer_fpo')}
              className="text-xs shrink-0"
            >
              Switch to FPO
            </Button>
          </div>
        )}

        {/* Page Title & Back Link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#135D38] mb-1">
              <Link href="/dashboard/fpo" className="hover:underline flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> FPO Dashboard
              </Link>
              <span>/</span>
              <span>New Grain Lot</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F4A29]">
              Post Verified Grain Lot
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              List bulk non-perishable harvest lots with dynamic Agmarknet Mandi benchmark pricing.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-emerald-800 bg-[#EBF7EC] px-3 py-1.5 rounded-full border border-[#CDE9CE] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#5DAE2C]" /> Escrow Secured Direct Selling
            </span>
          </div>
        </div>

        {/* SUCCESS STATE */}
        {submitSuccess ? (
          <Card className="border-[#5DAE2C] shadow-lg">
            <CardContent className="p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F4A29] bg-[#EBF7EC] px-3 py-1 rounded-full border border-[#CDE9CE]">
                  Lot Published Successfully
                </span>
                <h2 className="text-2xl font-extrabold text-[#0F4A29] mt-2">
                  {totalQuantity} Q of {cropName} ({variety}) is Live!
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto mt-1">
                  Your lot has been listed on the national bulk buyer marketplace at ₹
                  {pricePerQuintal.toLocaleString('en-IN')}/Quintal. Bulk buyers across India can now submit escrow-protected purchase orders.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href={`/marketplace/${createdLotId}`}>
                  <Button variant="primary" className="gap-2">
                    <span>View Marketplace Listing</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/fpo">
                  <Button variant="outline">Back to FPO Dashboard</Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSubmitSuccess(false);
                    setCurrentStep(1);
                  }}
                >
                  List Another Grain Lot
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* MULTI-STEP WIZARD FORM */
          <div className="space-y-6">
            {/* Step Indicators */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { step: 1, title: 'Crop Specs', desc: 'Variety & Grade' },
                { step: 2, title: 'Quality & Moisture', desc: 'Moisture & Bags' },
                { step: 3, title: 'Pricing & Mandi', desc: 'Agmarknet Benchmark' },
                { step: 4, title: 'Photos & Location', desc: 'Storage & Images' },
              ].map((s) => (
                <div
                  key={s.step}
                  onClick={() => s.step < currentStep && setCurrentStep(s.step)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    currentStep === s.step
                      ? 'border-[#0F4A29] bg-white ring-2 ring-[#0F4A29]/20 shadow-xs'
                      : currentStep > s.step
                      ? 'border-[#5DAE2C] bg-[#EBF7EC]/60 text-[#0F4A29]'
                      : 'border-slate-200 bg-white/50 text-slate-400 opacity-70'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider block">
                    Step 0{s.step}
                  </span>
                  <p className="text-xs font-bold text-[#0F4A29] mt-0.5 truncate">{s.title}</p>
                </div>
              ))}
            </div>

            {formError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <Card className="border-[#DCE8DC] shadow-sm">
              <CardContent className="p-6 md:p-8">
                <form onSubmit={handleSubmitListing}>
                  {/* STEP 1: CROP SELECTION & GRADING */}
                  {currentStep === 1 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                      <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-lg font-bold text-[#0F4A29]">
                          Step 1: Crop Commodity & Variety Selection
                        </h3>
                        <p className="text-xs text-slate-500">
                          Select the non-perishable grain commodity and specific variety specs.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cropSelect">Commodity Name</Label>
                          <Select
                            id="cropSelect"
                            value={cropName}
                            onChange={(e) => handleCropChange(e.target.value)}
                          >
                            {Object.keys(COMMODITY_MANDI_MAP).map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="catSelect">Commodity Category</Label>
                          <Select
                            id="catSelect"
                            value={category}
                            onChange={(e) => setCategory(e.target.value as CropCategory)}
                          >
                            <option value="rice">Rice (Paddy / Milled)</option>
                            <option value="wheat">Wheat (Food Grade / Atta Quality)</option>
                            <option value="pulses">Pulses & Dal</option>
                            <option value="coarse_grains">Coarse Grains & Millets</option>
                            <option value="oilseeds">Oilseeds</option>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="varietyInput">Exact Variety / Commercial Grade Name</Label>
                        <Input
                          id="varietyInput"
                          value={variety}
                          onChange={(e) => setVariety(e.target.value)}
                          placeholder="e.g. Traditional 1121 Extra Long Grain, C-306 Sharbati, Latur Fatka"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="gradeSelect">Quality Grade Standard</Label>
                          <Select
                            id="gradeSelect"
                            value={grade}
                            onChange={(e) => setGrade(e.target.value as GrainGrade)}
                          >
                            <option value="Grade A">Grade A (Premium Export Quality)</option>
                            <option value="Grade B">Grade B (Commercial / Processing Quality)</option>
                            <option value="Fair Average Quality (FAQ)">
                              Fair Average Quality (FAQ Standard)
                            </option>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="harvestDate">Harvest Date</Label>
                          <div className="relative">
                            <Input
                              id="harvestDate"
                              type="date"
                              value={harvestDate}
                              onChange={(e) => setHarvestDate(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-[#F4F8F4] rounded-xl border border-[#DCE8DC] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-[#0F4A29]">Organic Certified Lot?</p>
                          <p className="text-[11px] text-slate-500">
                            Check if certified by NPOP / Jaivik Bharat
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isOrganic}
                          onChange={(e) => setIsOrganic(e.target.checked)}
                          className="w-5 h-5 accent-[#0F4A29] rounded cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 2: MOISTURE & PHYSICAL QUALITY */}
                  {currentStep === 2 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                      <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-lg font-bold text-[#0F4A29]">
                          Step 2: Grain Moisture & Packaging Specifications
                        </h3>
                        <p className="text-xs text-slate-500">
                          Accurate moisture levels prevent spoilage and guarantee high buyer trust scores.
                        </p>
                      </div>

                      {/* Moisture Slider with Interactive Visual Indicator */}
                      <div className="bg-[#F7FCF8] p-4.5 rounded-xl border border-[#D0EBD2] space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <Droplets className="w-5 h-5 text-[#0F4A29]" />
                            <Label className="mb-0">Moisture Content (%)</Label>
                          </div>
                          <span className="text-sm font-extrabold text-[#0F4A29] bg-[#EBF7EC] px-3 py-1 rounded-md border border-[#CDE9CE]">
                            {moisture}% Moisture
                          </span>
                        </div>

                        <Slider
                          min={8}
                          max={20}
                          step={0.1}
                          value={moisture}
                          onChange={(e) => setMoisture(parseFloat(e.target.value))}
                        />

                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>8% (Very Dry)</span>
                          <span className="text-emerald-700 font-semibold">
                            Recommended Safe Storage: &lt; 12.5%
                          </span>
                          <span>20% (High Moisture)</span>
                        </div>

                        <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs">
                          {moisture <= 12 ? (
                            <span className="text-emerald-700 font-semibold">
                              ✅ Optimal Safe Moisture: Eligible for 12-month long warehouse storage without fungal risk.
                            </span>
                          ) : moisture <= 14 ? (
                            <span className="text-amber-700 font-semibold">
                              ⚠️ Moderate Moisture: Suitable for immediate processing or dry storage within 60 days.
                            </span>
                          ) : (
                            <span className="text-rose-700 font-semibold">
                              ❌ High Moisture: Mechanical aeration recommended prior to bulk shipment.
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="foreignMatter">Foreign Matter / Impurity (%)</Label>
                          <Input
                            id="foreignMatter"
                            type="number"
                            step="0.05"
                            value={foreignMatter}
                            onChange={(e) => setForeignMatter(parseFloat(e.target.value))}
                            placeholder="e.g. 0.20%"
                          />
                          <p className="text-[11px] text-slate-400 mt-1">Standard FAQ tolerance is &le; 1.0%</p>
                        </div>

                        <div>
                          <Label htmlFor="bagWeightSelect">Bag Weight Unit</Label>
                          <Select
                            id="bagWeightSelect"
                            value={bagWeight}
                            onChange={(e) => setBagWeight(parseInt(e.target.value))}
                          >
                            <option value={50}>50 kg Standard Bags</option>
                            <option value={25}>25 kg Retail Ready Bags</option>
                            <option value={100}>100 kg Bulk Gunny Sacks</option>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="packagingType">Packaging Material</Label>
                        <Input
                          id="packagingType"
                          value={packagingType}
                          onChange={(e) => setPackagingType(e.target.value)}
                          placeholder="e.g. Double Stitched Jute Gunny Bags, HDPE Woven Sacks with Liner"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 3: QUANTITY, PRICE & DYNAMIC AGMARKNET BENCHMARK */}
                  {currentStep === 3 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                      <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-lg font-bold text-[#0F4A29]">
                          Step 3: Lot Volume & Real-time Agmarknet Benchmarking
                        </h3>
                        <p className="text-xs text-slate-500">
                          Set your price per quintal and review instant price sentiment against national APMC Mandi rates.
                        </p>
                      </div>

                      {/* Dynamic Agmarknet Benchmark Widget */}
                      <BenchmarkWidget
                        cropName={cropName}
                        pricePerQuintal={pricePerQuintal}
                        state={warehouseState}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="totalQty">Total Lot Quantity (Quintals)</Label>
                          <div className="relative">
                            <Input
                              id="totalQty"
                              type="number"
                              min={10}
                              value={totalQuantity}
                              onChange={(e) => setTotalQuantity(parseInt(e.target.value) || 0)}
                              className="font-bold text-[#0F4A29] text-base"
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Equivalent to {totalQuantity * 100} kg ({Math.round((totalQuantity * 100) / 1000)} Metric Tons)
                          </p>
                        </div>

                        <div>
                          <Label htmlFor="moq">Minimum Order Quantity (MOQ)</Label>
                          <Input
                            id="moq"
                            type="number"
                            min={5}
                            max={totalQuantity}
                            value={minOrderQty}
                            onChange={(e) => setMinOrderQty(parseInt(e.target.value) || 0)}
                          />
                          <p className="text-[11px] text-slate-500 mt-1">
                            Smallest lot size a buyer can purchase
                          </p>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="pricePerQ">Quoted Price per Quintal (₹ / Q)</Label>
                        <div className="relative">
                          <Input
                            id="pricePerQ"
                            type="number"
                            min={500}
                            value={pricePerQuintal}
                            onChange={(e) => setPricePerQuintal(parseInt(e.target.value) || 0)}
                            className="font-extrabold text-xl text-[#0F4A29] h-12"
                          />
                        </div>
                        <div className="flex justify-between items-center text-xs mt-1.5">
                          <span className="text-slate-500">
                            Gross Potential Revenue: ₹{(totalQuantity * pricePerQuintal).toLocaleString('en-IN')}
                          </span>
                          <span className="font-semibold text-emerald-800 bg-[#EBF7EC] px-2 py-0.5 rounded">
                            ₹{(pricePerQuintal / 100).toFixed(2)} per kg
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: WAREHOUSE LOGISTICS & PHOTO UPLOADER */}
                  {currentStep === 4 && (
                    <div className="space-y-5 animate-in fade-in duration-200">
                      <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-lg font-bold text-[#0F4A29]">
                          Step 4: Warehouse Storage Location & Grain Photos
                        </h3>
                        <p className="text-xs text-slate-500">
                          Provide storage dispatch location for transport calculation and upload clear grain lot photos.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <Label htmlFor="whState">State</Label>
                          <Input
                            id="whState"
                            value={warehouseState}
                            onChange={(e) => setWarehouseState(e.target.value)}
                            placeholder="e.g. Haryana, Madhya Pradesh"
                          />
                        </div>
                        <div>
                          <Label htmlFor="whDistrict">District / Mandi City</Label>
                          <Input
                            id="whDistrict"
                            value={warehouseDistrict}
                            onChange={(e) => setWarehouseDistrict(e.target.value)}
                            placeholder="e.g. Karnal, Sehore"
                          />
                        </div>
                        <div>
                          <Label htmlFor="whPincode">Warehouse Pincode</Label>
                          <Input
                            id="whPincode"
                            value={warehousePincode}
                            onChange={(e) => setWarehousePincode(e.target.value)}
                            placeholder="132001"
                          />
                        </div>
                      </div>

                      {/* Drag and Drop Photo Uploader */}
                      <div>
                        <Label>Produce & Packaging Images</Label>
                        <ProducePhotoUploader
                          images={images}
                          onChange={(imgs) => setImages(imgs)}
                        />
                      </div>

                      {/* Review Summary before submission */}
                      <div className="p-4 bg-[#F4F8F4] rounded-xl border border-[#DCE8DC] space-y-2 text-xs">
                        <h4 className="font-bold text-[#0F4A29] uppercase tracking-wider text-[11px]">
                          Lot Listing Final Summary:
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-700">
                          <div>
                            <span className="text-slate-400 block">Commodity:</span>
                            <span className="font-bold">{cropName}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Volume:</span>
                            <span className="font-bold">{totalQuantity} Quintals</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Price / Quintal:</span>
                            <span className="font-bold text-[#0F4A29]">
                              ₹{pricePerQuintal.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Moisture:</span>
                            <span className="font-bold">{moisture}% ({grade})</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP NAVIGATION BUTTONS */}
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    {currentStep > 1 ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevStep}
                        className="gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Previous Step</span>
                      </Button>
                    ) : (
                      <Link href="/dashboard/fpo">
                        <Button type="button" variant="ghost">
                          Cancel
                        </Button>
                      </Link>
                    )}

                    {currentStep < 4 ? (
                      <Button
                        type="button"
                        variant="primary"
                        onClick={handleNextStep}
                        className="gap-1.5 ml-auto"
                      >
                        <span>Continue to Step 0{currentStep + 1}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        variant="accent"
                        isLoading={isSubmitting}
                        className="gap-2 ml-auto bg-[#5DAE2C] hover:bg-[#4C9123] text-white"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Publish Lot to National Marketplace</span>
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
