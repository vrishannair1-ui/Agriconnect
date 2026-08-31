'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { DataService } from '@/lib/services/data-service';
import { Order } from '@/types/database.types';
import { useRole } from '@/components/role-context';
import { EscrowTracker } from '@/components/escrow-tracker';
import { EscrowReleaseModal } from '@/components/escrow-release-modal';
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  MapPin,
  Calendar,
  Building,
  KeyRound,
  DollarSign,
  FileText,
  AlertTriangle,
  ArrowLeft,
  Clock,
  Sparkles,
  Printer,
  Package,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function OrderLifecyclePage() {
  const params = useParams();
  const id = params.id as string;
  const { currentRole, currentProfile } = useRole();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Escrow release modal
  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState(false);
  const [payoutSuccessMessage, setPayoutSuccessMessage] = useState<string | null>(null);

  // FPO Dispatch Form State
  const [carrierName, setCarrierName] = useState('VRL Logistics Bulk Freight Ltd.');
  const [trackingNumber, setTrackingNumber] = useState('VRL-BULK-99042');
  const [vehicleNumber, setVehicleNumber] = useState('HR 45 B 8912 (16-Wheeler Tarpaulin Truck)');
  const [isDispatching, setIsDispatching] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      if (id) {
        const found = await DataService.getOrderById(id);
        if (found) {
          setOrder(found);
          if (found.carrier_name) setCarrierName(found.carrier_name);
          if (found.tracking_number) setTrackingNumber(found.tracking_number);
          if (found.vehicle_number) setVehicleNumber(found.vehicle_number);
        }
        setIsLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  const handleDispatchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setIsDispatching(true);

    try {
      const updated = await DataService.updateDispatchStatus(
        order.id,
        carrierName,
        trackingNumber,
        vehicleNumber
      );
      setOrder({ ...updated });
    } catch (err) {
      console.error(err);
    } finally {
      setIsDispatching(false);
    }
  };

  const handleEscrowReleasedSuccess = (updatedOrder: Order, payoutRef: string) => {
    setOrder({ ...updatedOrder });
    setPayoutSuccessMessage(
      `🎉 Payout of ₹${updatedOrder.grain_subtotal.toLocaleString('en-IN')} has been disbursed to ${updatedOrder.listing?.fpo?.organization_name}. Transaction Reference: ${payoutRef}`
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center py-20">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-[#0F4A29] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Loading escrow contract & order timeline...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] py-20 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800">Order not found</h2>
        <p className="text-xs text-slate-500 mt-1">This order reference may be invalid or archived.</p>
        <Link href="/orders">
          <Button variant="primary" className="mt-4">
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  const isDelivered = order.order_status === 'DELIVERED_RELEASED';
  const isInTransit = order.order_status === 'IN_TRANSIT';
  const isEscrowLocked = order.order_status === 'ESCROW_LOCKED';

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F4A29]">
            <Link href="/orders" className="hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> All Orders
            </Link>
            <span>/</span>
            <span>Order #{order.order_number}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="text-xs gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Invoice & Receipt
            </Button>
          </div>
        </div>

        {/* Payout Success Alert */}
        {payoutSuccessMessage && (
          <div className="bg-[#EBF7EC] border border-[#5DAE2C] p-4 rounded-xl text-xs text-[#0F4A29] flex items-center justify-between shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#5DAE2C] shrink-0" />
              <span className="font-semibold">{payoutSuccessMessage}</span>
            </div>
            <button
              onClick={() => setPayoutSuccessMessage(null)}
              className="text-slate-400 hover:text-slate-700 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Order Header Summary Banner */}
        <div className="bg-white rounded-2xl p-6 border border-[#DCE8DC] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Order Reference
              </span>
              <Badge
                variant={
                  isDelivered
                    ? 'escrowReleased'
                    : isInTransit
                    ? 'info'
                    : 'escrowLocked'
                }
              >
                {isDelivered ? 'Funds Released to Farmer' : isInTransit ? 'Consignment In Transit' : 'Escrow Locked'}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F4A29]">
              {order.order_number}
            </h1>
            <p className="text-xs text-slate-500">
              Placed on {new Date(order.created_at).toLocaleString()} • Escrow Transaction ID: {order.escrow?.razorpay_order_id || 'RZP-ESCROW-2026'}
            </p>
          </div>

          {/* Escrow Value & Primary Action Button */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-[#F4F8F4] p-4 rounded-xl border border-[#DCE8DC]">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Total Escrow Deposited
              </span>
              <span className="text-2xl font-black text-[#0F4A29]">
                ₹{order.total_amount.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-emerald-700 block font-medium">
                Farmer Payout: ₹{order.grain_subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            {/* If NOT delivered yet, show delivery confirmation trigger */}
            {!isDelivered ? (
              <Button
                variant="accent"
                onClick={() => setIsReleaseModalOpen(true)}
                className="gap-2 bg-[#5DAE2C] hover:bg-[#4C9123] text-white shadow-sm font-bold"
              >
                <KeyRound className="w-4 h-4" />
                <span>Verify 6-Digit PIN & Release Payout</span>
              </Button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-2 rounded-lg border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Escrow Payout Disbursed</span>
              </div>
            )}
          </div>
        </div>

        {/* 5-STAGE MILESTONE STEPPER */}
        <EscrowTracker order={order} />

        {/* 2-COLUMN ORDER DETAILS & LOGISTICS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT 7 COLS: LOT SPECIFICATIONS, CARRIER INFO & BUYER PIN */}
          <div className="lg:col-span-7 space-y-6">
            {/* Grain Lot Specifications */}
            <Card className="border-[#DCE8DC]">
              <CardHeader className="pb-3 border-b border-slate-100">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>Purchased Grain Lot Specifications</span>
                  <Badge variant="gradeA">{order.listing?.grade || 'Grade A'}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs">
                <div className="flex items-start gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <Image
                      src={
                        order.listing?.images[0] ||
                        'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'
                      }
                      alt={order.listing?.crop_name || 'Grain Lot'}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="text-base font-bold text-[#0F4A29]">
                      {order.listing?.crop_name}
                    </h3>
                    <p className="text-slate-600">{order.listing?.variety}</p>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 pt-1">
                      <span>Quantity: <strong className="text-slate-800">{order.quantity_quintals} Q ({order.quantity_quintals * 100} kg)</strong></span>
                      <span>•</span>
                      <span>Moisture: <strong className="text-slate-800">{order.listing?.moisture_percentage}%</strong></span>
                      <span>•</span>
                      <span>Packaging: <strong className="text-slate-800">{order.listing?.bag_weight_kg}kg Jute Bags</strong></span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-[#F7FCF8] rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 uppercase text-[10px] block font-semibold">Seller FPO</span>
                    <span className="font-bold text-slate-800 block truncate">
                      {order.listing?.fpo?.organization_name}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      {order.listing?.fpo?.district}, {order.listing?.fpo?.state}
                    </span>
                  </div>

                  <div className="p-3 bg-[#F7FCF8] rounded-xl border border-[#DCE8DC]">
                    <span className="text-slate-400 uppercase text-[10px] block font-semibold">Buyer Institution</span>
                    <span className="font-bold text-slate-800 block truncate">
                      {order.buyer?.organization_name || 'Swad Mega Retailers'}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      {order.delivery_city}, {order.delivery_state}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Consignment Dispatch & Freight Tracking */}
            <Card className="border-[#DCE8DC]">
              <CardHeader className="pb-3 border-b border-slate-100">
                <CardTitle className="text-base flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#0F4A29]" />
                  <span>Freight Carrier & Consignment Logistics</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs">
                {order.carrier_name ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 text-[10px] block uppercase">Freight Carrier</span>
                        <span className="font-bold text-slate-900">{order.carrier_name}</span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 text-[10px] block uppercase">LR / Waybill Number</span>
                        <span className="font-bold text-[#0F4A29]">{order.tracking_number}</span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 text-[10px] block uppercase">Assigned Vehicle</span>
                        <span className="font-bold text-slate-900">{order.vehicle_number}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-[#EFF6FF] border border-blue-200 rounded-xl text-blue-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span>
                          Estimated Delivery Date: <strong>{order.estimated_delivery_date || 'Within 3 Business Days'}</strong>
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded">
                        GPS Active
                      </span>
                    </div>
                  </div>
                ) : (
                  /* FPO Dispatch Form (allows FPO or Admin to dispatch) */
                  <form onSubmit={handleDispatchOrder} className="space-y-3 bg-[#F7FCF8] p-4 rounded-xl border border-[#DCE8DC]">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F4A29]">
                      <Package className="w-4 h-4 text-[#5DAE2C]" />
                      <span>FPO Dispatch Console: Update Transport Details</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <Label htmlFor="cName" className="text-[11px]">Carrier / Transport Name</Label>
                        <Input
                          id="cName"
                          value={carrierName}
                          onChange={(e) => setCarrierName(e.target.value)}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div>
                        <Label htmlFor="tNum" className="text-[11px]">Waybill / Consignment LR No.</Label>
                        <Input
                          id="tNum"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div>
                        <Label htmlFor="vNum" className="text-[11px]">Truck Registration No.</Label>
                        <Input
                          id="vNum"
                          value={vehicleNumber}
                          onChange={(e) => setVehicleNumber(e.target.value)}
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      size="sm"
                      variant="primary"
                      isLoading={isDispatching}
                      className="text-xs gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5" /> Dispatch Consignment
                    </Button>
                  </form>
                )}

                {/* Delivery Warehouse Address */}
                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0F4A29] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Destination Delivery Address:</span>
                    <p className="text-slate-600 mt-0.5">
                      {order.delivery_address}, {order.delivery_city}, {order.delivery_state} - {order.delivery_pincode}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Buyer Delivery PIN Card */}
            <Card className="border-[#0F4A29]/20 bg-[#F7FCF8]">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-[#0F4A29]" />
                    <span>6-Digit Delivery Confirmation PIN</span>
                  </div>
                  {order.delivery_code_verified ? (
                    <Badge variant="success">Verified & Released</Badge>
                  ) : (
                    <Badge variant="escrowLocked">Awaiting Receipt</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-0 space-y-3 text-xs">
                <p className="text-slate-600">
                  This 6-digit confirmation code must be entered once the physical grain lot arrives and quality is inspected at your warehouse.
                </p>

                <div className="flex items-center justify-center p-4 bg-white rounded-xl border border-[#D0EBD2] text-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Your Delivery Confirmation PIN
                    </span>
                    <span className="font-mono text-3xl font-extrabold tracking-[0.3em] text-[#0F4A29]">
                      {order.delivery_verification_code}
                    </span>
                  </div>
                </div>

                {!isDelivered && (
                  <Button
                    size="md"
                    variant="accent"
                    onClick={() => setIsReleaseModalOpen(true)}
                    className="w-full gap-2 bg-[#5DAE2C] hover:bg-[#4C9123] text-white font-bold shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Grain Lot & Release Farmer Payout</span>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT 5 COLS: ESCROW FINANCIAL LEDGER & AUDIT TRAIL */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-[#DCE8DC] shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#0F4A29]" />
                  <span>Escrow Financial Ledger</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs">
                <div className="space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Grain Lot Value ({order.quantity_quintals} Q × ₹{order.price_per_quintal.toLocaleString('en-IN')}):</span>
                    <span className="font-bold text-slate-900">
                      ₹{order.grain_subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Direct Freight & Transport:</span>
                    <span className="font-semibold text-slate-800">
                      ₹{order.transport_fee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Escrow Service Fee (1%):</span>
                    <span className="font-semibold text-slate-800">
                      ₹{order.platform_fee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (5%):</span>
                    <span className="font-semibold text-slate-800">
                      ₹{order.gst_amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-extrabold text-[#0F4A29]">
                    <span>Total Deposited into Escrow:</span>
                    <span className="text-base">₹{order.total_amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Farmer Payout Disbursement Status */}
                <div className="p-3.5 bg-[#F4F8F4] rounded-xl border border-[#DCE8DC] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F4A29]">Farmer Payout Status:</span>
                    <Badge
                      variant={
                        order.escrow?.escrow_status === 'RELEASED_TO_FARMER'
                          ? 'escrowReleased'
                          : 'escrowLocked'
                      }
                    >
                      {order.escrow?.escrow_status === 'RELEASED_TO_FARMER'
                        ? 'Disbursed to Bank/UPI'
                        : 'Held in Escrow'}
                    </Badge>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600 pt-1">
                    <p>
                      <strong>Disbursement Amount:</strong> ₹{order.grain_subtotal.toLocaleString('en-IN')}
                    </p>
                    <p>
                      <strong>Beneficiary UPI/A/C:</strong> {order.listing?.fpo?.upi_id || 'karnalagro@pnb'} ({order.listing?.fpo?.bank_account_number_masked})
                    </p>
                    {order.escrow?.payout_reference_id && (
                      <p className="font-mono text-emerald-800 font-bold">
                        <strong>IMPS Ref:</strong> {order.escrow.payout_reference_id}
                      </p>
                    )}
                  </div>
                </div>

                {/* Dispute Guarantee Protocol */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-[11px] space-y-1">
                  <div className="flex items-center gap-1 font-semibold text-slate-700">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#5DAE2C]" />
                    <span>Dispute Resolution Guarantee</span>
                  </div>
                  <p>
                    In case of moisture discrepancy exceeding 2% or damaged bag seals, the buyer may raise an inspection dispute before PIN entry to hold escrow funds for Agronomist review.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* ESCROW RELEASE MODAL */}
      {isReleaseModalOpen && (
        <EscrowReleaseModal
          isOpen={isReleaseModalOpen}
          onClose={() => setIsReleaseModalOpen(false)}
          order={order}
          onSuccess={handleEscrowReleasedSuccess}
        />
      )}
    </div>
  );
}
