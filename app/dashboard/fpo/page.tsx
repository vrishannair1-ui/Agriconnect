'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRole } from '@/components/role-context';
import { DataService } from '@/lib/services/data-service';
import { Listing, Order } from '@/types/database.types';
import {
  Sprout,
  PlusCircle,
  TrendingUp,
  Package,
  CheckCircle2,
  Lock,
  Truck,
  ArrowRight,
  Eye,
  MapPin,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function FPODashboardPage() {
  const { currentProfile, currentRole, switchRole } = useRole();
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const allListings = await DataService.getListings();
        const allOrders = await DataService.getOrders('farmer_fpo', currentProfile.id);
        setListings(allListings);
        setOrders(allOrders);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentProfile]);

  const totalStock = listings.reduce((sum, l) => sum + l.available_quantity_quintals, 0);
  const totalReceivedDisbursements = orders
    .filter((o) => o.order_status === 'DELIVERED_RELEASED')
    .reduce((sum, o) => sum + o.grain_subtotal, 0);
  const pendingInEscrow = orders
    .filter((o) => o.order_status === 'ESCROW_LOCKED' || o.order_status === 'IN_TRANSIT')
    .reduce((sum, o) => sum + o.grain_subtotal, 0);

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top FPO Identity Banner */}
        <div className="bg-white rounded-2xl p-6 border border-[#DCE8DC] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0F4A29] text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
              🌾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-[#0F4A29]">
                  {currentProfile.organization_name || 'Karnal Agro Farmer Producer Co.'}
                </h1>
                <Badge variant="gradeA">APMC Verified</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manager: <strong>{currentProfile.full_name}</strong> • License: {currentProfile.mandi_license_no || 'HR/KRN/2023/M-891'} • Bank A/C: {currentProfile.bank_account_number_masked || '•••• •••• 8821'}
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">
                📍 {currentProfile.district}, {currentProfile.state} Warehousing Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard/fpo/new-listing">
              <Button variant="accent" size="md" className="gap-2 bg-[#5DAE2C] hover:bg-[#4C9123] text-white font-bold shadow-xs">
                <PlusCircle className="w-4 h-4" />
                <span>List New Grain Lot</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* FPO KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Available Lot Inventory</span>
              <span className="text-2xl font-black text-[#0F4A29] mt-1 block">
                {totalStock} Quintals
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                {listings.length} Active Grain Lots Live
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Disbursed Farmer Payouts</span>
              <span className="text-2xl font-black text-[#16A34A] mt-1 block">
                ₹{totalReceivedDisbursements.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Credited to FPO Bank / UPI
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Funds Locked in Escrow</span>
              <span className="text-2xl font-black text-[#D97706] mt-1 block">
                ₹{pendingInEscrow.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-amber-700 font-medium">
                Awaiting Transit & Delivery Sign-off
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Active Purchase Orders</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {orders.length} Orders
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                From Verified Food Retailers
              </span>
            </CardContent>
          </Card>
        </div>

        {/* FPO Grain Lots Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#0F4A29]">Your Published Grain Lots</h3>
              <p className="text-xs text-slate-500">Live commodity inventory accessible by national bulk buyers</p>
            </div>
            <Link href="/dashboard/fpo/new-listing">
              <Button size="sm" variant="outline" className="text-xs gap-1.5">
                <PlusCircle className="w-3.5 h-3.5" /> Add Another Lot
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((lot) => (
              <Card key={lot.id} className="border-[#DCE8DC] overflow-hidden hover:border-[#0F4A29] transition-all shadow-xs flex flex-col justify-between">
                <div>
                  <div className="relative h-40 w-full bg-slate-100">
                    <Image
                      src={lot.images[0] || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'}
                      alt={lot.crop_name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <Badge variant="gradeA" className="text-[11px]">{lot.grade}</Badge>
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-black/60 backdrop-blur-xs text-white px-2 py-0.5 rounded text-[11px]">
                      {lot.moisture_percentage}% Moisture
                    </div>
                  </div>

                  <div className="p-4 space-y-2 text-xs">
                    <div>
                      <h4 className="font-bold text-sm text-[#0F4A29] line-clamp-1">{lot.crop_name}</h4>
                      <p className="text-slate-500 text-[11px] line-clamp-1">{lot.variety}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#F7FCF8] rounded-lg border border-[#DCE8DC] text-[11px]">
                      <div>
                        <span className="text-slate-400 block uppercase text-[9px]">Available Stock:</span>
                        <span className="font-bold text-slate-900">{lot.available_quantity_quintals} Q</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase text-[9px]">Lot Price:</span>
                        <span className="font-bold text-[#0F4A29]">₹{lot.price_per_quintal.toLocaleString('en-IN')}/Q</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between border-t border-slate-100">
                  <span className="text-[11px] text-emerald-700 font-semibold">● Active in Marketplace</span>
                  <Link href={`/marketplace/${lot.id}`}>
                    <Button variant="ghost" size="sm" className="text-xs gap-1">
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
