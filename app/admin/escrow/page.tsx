'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRole } from '@/components/role-context';
import { DataService } from '@/lib/services/data-service';
import { Order } from '@/types/database.types';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  FileText,
  Building,
  KeyRound,
  ArrowRight,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function AdminEscrowPage() {
  const { currentRole, switchRole } = useRole();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const all = await DataService.getOrders('platform_admin');
      setOrders(all);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalLockedInEscrow = orders
    .filter((o) => o.order_status === 'ESCROW_LOCKED' || o.order_status === 'IN_TRANSIT')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const totalDisbursed = orders
    .filter((o) => o.order_status === 'DELIVERED_RELEASED')
    .reduce((sum, o) => sum + o.grain_subtotal, 0);

  const totalPlatformCommissions = orders.reduce((sum, o) => sum + o.platform_fee, 0);

  const filteredOrders = orders.filter(
    (o) =>
      o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.listing?.crop_name && o.listing.crop_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.buyer?.organization_name && o.buyer.organization_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.listing?.fpo?.organization_name && o.listing.fpo.organization_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Role Switcher if not platform admin */}
        {currentRole !== 'platform_admin' && (
          <div className="bg-[#EBF7EC] border border-[#CDE9CE] rounded-xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#0F4A29]">
              <ShieldCheck className="w-4 h-4 text-[#5DAE2C]" />
              <span>
                You are currently viewing as <strong>{currentRole}</strong>. Switch to <strong>Platform Admin</strong> to exercise escrow management permissions.
              </span>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => switchRole('platform_admin')}
              className="text-xs"
            >
              Switch to Admin
            </Button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#135D38] mb-1">
              <span>National Agricultural Directorate</span>
              <span>•</span>
              <span>Escrow Custody Node</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F4A29]">
              Platform Escrow Oversight & Node Ledger
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Auditing smart contract escrow pools, automated UPI disbursements, and transaction dispute logs.
            </p>
          </div>

          <Button variant="outline" size="sm" onClick={loadData} className="gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Node Ledger
          </Button>
        </div>

        {/* Global Financial Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Total Escrow Custody</span>
              <span className="text-3xl font-black text-[#D97706] mt-1 block">
                ₹{totalLockedInEscrow.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-amber-700 font-medium">
                Locked in ICICI/Razorpay Trust Account
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Completed Disbursements</span>
              <span className="text-3xl font-black text-[#16A34A] mt-1 block">
                ₹{totalDisbursed.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Released to Farmer FPOs via IMPS/UPI
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#DCE8DC] bg-white">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase block">Platform Fee Revenue</span>
              <span className="text-3xl font-black text-[#0F4A29] mt-1 block">
                ₹{totalPlatformCommissions.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                1% Commission on cleared lots
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Escrow Audit Ledger Table */}
        <Card className="border-[#DCE8DC] shadow-xs">
          <CardHeader className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base font-bold text-[#0F4A29]">
                Live Escrow Accounts & Transaction Audit
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time status of all buyer deposits, delivery verification codes, and payout references
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <Input
                placeholder="Search order ID, FPO or buyer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#F7FCF8] text-slate-500 font-semibold uppercase text-[10px] border-b border-[#DCE8DC]">
                <tr>
                  <th className="py-3.5 px-4">Order ID & Date</th>
                  <th className="py-3.5 px-4">Commodity & Volume</th>
                  <th className="py-3.5 px-4">Buyer Entity</th>
                  <th className="py-3.5 px-4">Farmer / FPO</th>
                  <th className="py-3.5 px-4">Escrow Amount</th>
                  <th className="py-3.5 px-4">PIN & Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => {
                  const isReleased = ord.order_status === 'DELIVERED_RELEASED';
                  const isInTransit = ord.order_status === 'IN_TRANSIT';

                  return (
                    <tr key={ord.id} className="hover:bg-[#F4F8F4]/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link href={`/orders/${ord.id}`} className="font-mono font-bold text-[#0F4A29] hover:underline block">
                          {ord.order_number}
                        </Link>
                        <span className="text-[10px] text-slate-400">
                          {new Date(ord.created_at).toLocaleDateString()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block">
                          {ord.listing?.crop_name}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {ord.quantity_quintals} Q • {ord.listing?.grade}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-900 block truncate max-w-[140px]">
                          {ord.buyer?.organization_name || 'Buyer Retailer'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {ord.delivery_city}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-900 block truncate max-w-[140px]">
                          {ord.listing?.fpo?.organization_name}
                        </span>
                        <span className="text-[10px] text-emerald-700">
                          {ord.listing?.fpo?.upi_id || 'FPO Account'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-slate-900 block">
                          ₹{ord.total_amount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Fee: ₹{ord.platform_fee.toLocaleString('en-IN')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            isReleased
                              ? 'escrowReleased'
                              : isInTransit
                              ? 'info'
                              : 'escrowLocked'
                          }
                          className="mb-1"
                        >
                          {ord.order_status.replace('_', ' ')}
                        </Badge>
                        <span className="font-mono text-[10px] text-slate-500 block">
                          PIN: <strong>{ord.delivery_verification_code}</strong>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Link href={`/orders/${ord.id}`}>
                          <Button variant="outline" size="sm" className="text-xs h-7 px-2.5">
                            Inspect
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
