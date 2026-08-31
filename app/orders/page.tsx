'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DataService } from '@/lib/services/data-service';
import { Order, OrderStatus } from '@/types/database.types';
import { useRole } from '@/components/role-context';
import {
  ShieldCheck,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  Search,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function OrdersPage() {
  const { currentRole, currentProfile } = useRole();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await DataService.getOrders(currentRole, currentProfile.id);
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentRole, currentProfile]);

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter((o) => o.order_status === statusFilter);

  const totalEscrowLocked = orders
    .filter((o) => o.order_status === 'ESCROW_LOCKED' || o.order_status === 'IN_TRANSIT')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const totalReleasedPayouts = orders
    .filter((o) => o.order_status === 'DELIVERED_RELEASED')
    .reduce((sum, o) => sum + o.grain_subtotal, 0);

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#135D38] mb-1">
              <span>AgriConnect Escrow Ledger</span>
              <span>•</span>
              <span className="capitalize">{currentRole.replace('_', ' ')} Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F4A29]">
              Bulk Orders & Escrow Ledger
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Track purchase orders, milestone freight transitions, and instant farmer payouts.
            </p>
          </div>

          <Link href="/marketplace">
            <Button variant="primary" size="sm" className="gap-2 shadow-xs">
              <Package className="w-4 h-4" /> Explore Marketplace
            </Button>
          </Link>
        </div>

        {/* Financial KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase">Active Escrow Balance</span>
                <span className="text-2xl font-black text-[#D97706]">
                  ₹{totalEscrowLocked.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-amber-700 block mt-0.5">Held in Trust Node</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-200">
                <Lock className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase">Total Disbursed Payouts</span>
                <span className="text-2xl font-black text-[#16A34A]">
                  ₹{totalReleasedPayouts.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-emerald-700 block mt-0.5">Verified & Released</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-200">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase">Total Purchase Orders</span>
                <span className="text-2xl font-black text-[#0F4A29]">
                  {orders.length} Orders
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">100% Quality Audited</span>
              </div>
              <div className="p-3 bg-[#EBF7EC] rounded-xl text-[#0F4A29] border border-[#CDE9CE]">
                <ShieldCheck className="w-6 h-6 text-[#5DAE2C]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Filters Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'ESCROW_LOCKED', label: 'Escrow Locked' },
            { id: 'IN_TRANSIT', label: 'In Transit' },
            { id: 'DELIVERED_RELEASED', label: 'Delivered & Released' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-[#0F4A29] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-[#EBF7EC] border border-[#DCE8DC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List Table / Cards */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <Card className="border-[#DCE8DC] p-12 text-center">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No orders found in this view</h3>
              <p className="text-xs text-slate-500 mt-1">
                Browse our marketplace to place your first escrow-protected bulk grain lot order.
              </p>
              <Link href="/marketplace">
                <Button variant="primary" size="sm" className="mt-4">
                  Browse Marketplace
                </Button>
              </Link>
            </Card>
          ) : (
            filteredOrders.map((ord) => {
              const isReleased = ord.order_status === 'DELIVERED_RELEASED';
              const isInTransit = ord.order_status === 'IN_TRANSIT';

              return (
                <Card
                  key={ord.id}
                  className="border-[#DCE8DC] hover:border-[#0F4A29] transition-all p-5 shadow-xs bg-white"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Crop info & image */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                        <Image
                          src={
                            ord.listing?.images[0] ||
                            'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800'
                          }
                          alt={ord.listing?.crop_name || 'Crop'}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-[#0F4A29]">
                            {ord.order_number}
                          </span>
                          <Badge
                            variant={
                              isReleased
                                ? 'escrowReleased'
                                : isInTransit
                                ? 'info'
                                : 'escrowLocked'
                            }
                          >
                            {ord.order_status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {ord.quantity_quintals} Q of {ord.listing?.crop_name} ({ord.listing?.variety})
                        </h3>
                        <p className="text-xs text-slate-500">
                          Seller FPO: <span className="font-semibold text-slate-700">{ord.listing?.fpo?.organization_name}</span> • Placed {new Date(ord.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Middle: Financials & OTP info */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 text-xs">
                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase">Total Escrow Value:</span>
                        <span className="text-lg font-black text-[#0F4A29]">
                          ₹{ord.total_amount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="bg-[#F4F8F4] px-3 py-2 rounded-lg border border-[#DCE8DC]">
                        <span className="text-slate-500 text-[10px] block uppercase">Delivery PIN:</span>
                        <span className="font-mono font-bold text-sm text-[#0F4A29] tracking-widest">
                          {ord.delivery_verification_code}
                        </span>
                      </div>

                      {/* View Order Lifecycle CTA */}
                      <Link href={`/orders/${ord.id}`}>
                        <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
                          <span>Escrow Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
