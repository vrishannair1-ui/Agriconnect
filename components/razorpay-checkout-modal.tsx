'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Listing } from '@/types/database.types';
import { calculateOrderFinancials } from '@/lib/razorpay';
import { DataService } from '@/lib/services/data-service';
import { useRole } from './role-context';
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  AlertCircle,
  Building,
  CreditCard,
  Smartphone,
} from 'lucide-react';
import { Dialog } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing;
  initialQuantity?: number;
}

export function RazorpayCheckoutModal({
  isOpen,
  onClose,
  listing,
  initialQuantity = 50,
}: RazorpayCheckoutModalProps) {
  const router = useRouter();
  const { currentProfile } = useRole();

  const [quantity, setQuantity] = useState(
    Math.max(initialQuantity, listing.min_order_quantity_quintals || 10)
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentProfile.warehouse_address || 'Shed 4B, Lawrence Road Industrial Area, New Delhi'
  );
  const [deliveryCity, setDeliveryCity] = useState(currentProfile.district || 'New Delhi');
  const [deliveryState, setDeliveryState] = useState(currentProfile.state || 'Delhi');
  const [deliveryPincode, setDeliveryPincode] = useState(currentProfile.pincode || '110035');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'netbanking' | 'card'>('upi');
  const [step, setStep] = useState<'review' | 'payment_gateway' | 'processing' | 'success'>('review');
  const [createdOrderId, setCreatedOrderId] = useState<string>('');
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const financials = calculateOrderFinancials(
    quantity,
    listing.price_per_quintal,
    listing.warehouse_state,
    deliveryState
  );

  const handleStartPayment = () => {
    if (quantity < listing.min_order_quantity_quintals) {
      setError(`Minimum order quantity for this lot is ${listing.min_order_quantity_quintals} Quintals.`);
      return;
    }
    if (quantity > listing.available_quantity_quintals) {
      setError(`Only ${listing.available_quantity_quintals} Quintals available in this lot.`);
      return;
    }
    if (!deliveryAddress || !deliveryPincode) {
      setError('Please fill in complete delivery address and pincode.');
      return;
    }

    setError(null);
    setStep('payment_gateway');
  };

  const handleProcessSimulatedPayment = async () => {
    setStep('processing');
    setError(null);

    try {
      // Simulate Razorpay transaction delay
      await new Promise((res) => setTimeout(res, 1200));

      const newOrder = await DataService.createOrder({
        buyerId: currentProfile.id,
        listingId: listing.id,
        quantityQuintals: quantity,
        deliveryAddress,
        deliveryCity,
        deliveryState,
        deliveryPincode,
        notes,
      });

      setCreatedOrderId(newOrder.id);
      setCreatedOrderNumber(newOrder.order_number);
      setStep('success');

      // Trigger celebration confetti
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        });
      }
    } catch (err: any) {
      setError(err.message || 'Payment simulation failed.');
      setStep('review');
    }
  };

  const resetAndClose = () => {
    setStep('review');
    setError(null);
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={resetAndClose}
      title={
        step === 'review' ? (
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#0F4A29]" />
            <span>Escrow-Protected Bulk Order</span>
          </div>
        ) : step === 'payment_gateway' ? (
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-bold">Razorpay Escrow Gateway</span>
          </div>
        ) : null
      }
      description={
        step === 'review' ? (
          <span>
            {listing.crop_name} ({listing.variety}) • {listing.grade}
          </span>
        ) : null
      }
      maxWidth="lg"
    >
      {/* STEP 1: ORDER SPECIFICATION & ESCROW BREAKDOWN */}
      {step === 'review' && (
        <div className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quantity and Pricing summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F4F8F4] p-3.5 rounded-xl border border-[#DCE8DC]">
            <div>
              <Label htmlFor="qty">Order Quantity (in Quintals)</Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="qty"
                  type="number"
                  min={listing.min_order_quantity_quintals}
                  max={listing.available_quantity_quintals}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="font-bold text-[#0F4A29]"
                />
                <span className="text-xs font-semibold text-slate-500 shrink-0">
                  Quintals ({quantity * 100} kg)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                MOQ: {listing.min_order_quantity_quintals} Q • Available: {listing.available_quantity_quintals} Q
              </p>
            </div>

            <div>
              <Label>Lot Price & FPO Origin</Label>
              <div className="mt-1">
                <p className="text-lg font-black text-[#0F4A29]">
                  ₹{listing.price_per_quintal.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-slate-500">/ Quintal</span>
                </p>
                <p className="text-xs text-slate-600 truncate mt-0.5">
                  📍 {listing.warehouse_district}, {listing.warehouse_state}
                </p>
                <p className="text-[11px] text-emerald-700 font-medium">
                  {listing.fpo?.organization_name}
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Location inputs */}
          <div className="space-y-2">
            <Label htmlFor="address">Delivery Warehouse Address</Label>
            <Input
              id="address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Shed / Plot No, Industrial Area"
            />
            <div className="grid grid-cols-3 gap-2">
              <Input
                placeholder="City"
                value={deliveryCity}
                onChange={(e) => setDeliveryCity(e.target.value)}
              />
              <Input
                placeholder="State"
                value={deliveryState}
                onChange={(e) => setDeliveryState(e.target.value)}
              />
              <Input
                placeholder="Pincode"
                value={deliveryPincode}
                onChange={(e) => setDeliveryPincode(e.target.value)}
              />
            </div>
          </div>

          {/* Cost Ledger Table */}
          <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Grain Subtotal ({quantity} Quintals × ₹{listing.price_per_quintal.toLocaleString('en-IN')}):</span>
              <span className="font-semibold text-slate-800">
                ₹{financials.grain_subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-slate-400" /> Estimated Freight & Direct Transport:
              </span>
              <span className="font-semibold text-slate-800">
                ₹{financials.transport_fee.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>AgriConnect Platform Escrow Fee (1%):</span>
              <span className="font-semibold text-slate-800">
                ₹{financials.platform_fee.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST on Logistics & Services (5%):</span>
              <span className="font-semibold text-slate-800">
                ₹{financials.gst_amount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-[#0F4A29]">
              <span>Total Escrow Amount:</span>
              <span className="text-base">₹{financials.total_amount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Escrow Guarantee Notice */}
          <div className="bg-[#EBF7EC] border border-[#CDE9CE] rounded-xl p-3 flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-[#0F4A29] shrink-0 mt-0.5" />
            <div className="text-xs text-[#0F4A29]">
              <p className="font-bold">100% Escrow Milestone Protection</p>
              <p className="text-slate-600 mt-0.5 leading-tight">
                Funds are held in AgriConnect Escrow Trust Node. The Farmer is paid ONLY when you physically inspect the grain lot and provide your 6-digit confirmation PIN.
              </p>
            </div>
          </div>

          {/* Proceed Button */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleStartPayment} className="gap-2">
              <span>Pay into Escrow</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: SIMULATED RAZORPAY GATEWAY MODAL */}
      {step === 'payment_gateway' && (
        <div className="space-y-4">
          <div className="bg-[#0C2340] text-white p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">
                Razorpay Route Escrow
              </span>
              <h3 className="text-xl font-extrabold text-white">
                ₹{financials.total_amount.toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-slate-300">
                AgriConnect Trust Node • Order #{Math.floor(100000 + Math.random() * 900000)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600 uppercase">Select Corporate Payment Mode:</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-[#0F4A29] bg-[#EBF7EC] text-[#0F4A29] font-bold ring-1 ring-[#0F4A29]'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Smartphone className="w-5 h-5 mx-auto mb-1 text-[#0F4A29]" />
                <span className="text-xs block">UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  paymentMethod === 'netbanking'
                    ? 'border-[#0F4A29] bg-[#EBF7EC] text-[#0F4A29] font-bold ring-1 ring-[#0F4A29]'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Building className="w-5 h-5 mx-auto mb-1 text-[#0F4A29]" />
                <span className="text-xs block">NetBanking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-xl border text-center transition-all ${
                  paymentMethod === 'card'
                    ? 'border-[#0F4A29] bg-[#EBF7EC] text-[#0F4A29] font-bold ring-1 ring-[#0F4A29]'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <CreditCard className="w-5 h-5 mx-auto mb-1 text-[#0F4A29]" />
                <span className="text-xs block">Corp Card</span>
              </button>
            </div>
          </div>

          {paymentMethod === 'upi' && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <Label htmlFor="vpa" className="text-xs">
                Enter Corporate UPI ID (VPA)
              </Label>
              <Input id="vpa" defaultValue="swadfoods@hdfcbank" />
              <p className="text-[11px] text-slate-500">
                Payment request will be routed directly to your business UPI app.
              </p>
            </div>
          )}

          {paymentMethod === 'netbanking' && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <Label className="text-xs">Select Commercial Bank</Label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 border rounded bg-white font-medium">HDFC Bank Corporate</div>
                <div className="p-2 border rounded bg-white font-medium">State Bank of India</div>
                <div className="p-2 border rounded bg-white font-medium">ICICI Bank e-Banking</div>
                <div className="p-2 border rounded bg-white font-medium">Axis Bank Trade</div>
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => setStep('review')}>
              Back
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleProcessSimulatedPayment}
              className="bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>Lock ₹{financials.total_amount.toLocaleString('en-IN')} in Escrow</span>
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: PROCESSING STATE */}
      {step === 'processing' && (
        <div className="py-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EBF7EC] text-[#0F4A29] flex items-center justify-center mx-auto animate-spin">
            <ShieldCheck className="w-8 h-8 text-[#0F4A29]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0F4A29]">Securing Escrow Deposit...</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
              Communicating with Razorpay Escrow Node and generating cryptographic delivery verification token.
            </p>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS CONFIRMATION */}
      {step === 'success' && (
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Escrow Locked Successfully
            </span>
            <h3 className="text-xl font-extrabold text-[#0F4A29] mt-2">
              Order #{createdOrderNumber} Created!
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto mt-1">
              ₹{financials.total_amount.toLocaleString('en-IN')} is safely secured in Escrow.
              The Farmer FPO has been notified to package and dispatch your {quantity} Quintals grain lot.
            </p>
          </div>

          <div className="p-3 bg-[#F4F8F4] border border-[#DCE8DC] rounded-xl text-left text-xs max-w-sm mx-auto space-y-1">
            <p className="font-semibold text-[#0F4A29]">Next Steps for Buyer:</p>
            <p className="text-slate-600">
              1. Monitor live freight transit on your order tracking page.
            </p>
            <p className="text-slate-600">
              2. Upon delivery, inspect grain moisture and enter your 6-digit confirmation code to release the farmer payout.
            </p>
          </div>

          <div className="pt-2 flex justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => {
                resetAndClose();
                router.push(`/orders/${createdOrderId}`);
              }}
              className="gap-2"
            >
              <span>Track Order & Escrow</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
