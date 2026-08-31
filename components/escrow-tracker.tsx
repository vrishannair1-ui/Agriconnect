'use client';

import React from 'react';
import { Order, OrderStatus } from '@/types/database.types';
import { ShieldCheck, Package, Truck, CheckCircle2, DollarSign, Clock } from 'lucide-react';

interface EscrowTrackerProps {
  order: Order;
}

export function EscrowTracker({ order }: EscrowTrackerProps) {
  const getStepStatus = (stepIndex: number) => {
    // 0: Escrow Locked
    // 1: Dispatched
    // 2: In Transit
    // 3: Delivered
    // 4: Escrow Released

    const status = order.order_status;

    if (status === 'CANCELLED') {
      return stepIndex === 0 ? 'completed' : 'cancelled';
    }

    if (status === 'DELIVERED_RELEASED') {
      return 'completed';
    }

    if (status === 'IN_TRANSIT') {
      if (stepIndex <= 2) return 'completed';
      if (stepIndex === 3) return 'current';
      return 'pending';
    }

    if (status === 'ESCROW_LOCKED') {
      if (stepIndex === 0) return 'completed';
      if (stepIndex === 1) return 'current';
      return 'pending';
    }

    if (status === 'PENDING_PAYMENT') {
      if (stepIndex === 0) return 'current';
      return 'pending';
    }

    return 'pending';
  };

  const steps = [
    {
      title: 'Escrow Locked',
      description: '₹' + order.total_amount.toLocaleString('en-IN') + ' secured in Escrow Node',
      icon: ShieldCheck,
      date: order.escrow?.locked_at ? new Date(order.escrow.locked_at).toLocaleDateString() : 'Active',
    },
    {
      title: 'Consignment Packed',
      description: 'Quality tested & sealed in jute bags',
      icon: Package,
      date: order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Pending',
    },
    {
      title: 'In Transit',
      description: order.carrier_name || 'Direct freight truck assigned',
      icon: Truck,
      date: order.carrier_name ? 'Dispatched' : 'Pending',
    },
    {
      title: 'Delivery & Inspection',
      description: order.delivery_code_verified ? 'Verified with 6-digit PIN' : 'Pending buyer PIN sign-off',
      icon: CheckCircle2,
      date: order.actual_delivery_date ? new Date(order.actual_delivery_date).toLocaleDateString() : 'Est: ' + (order.estimated_delivery_date || 'In 4 days'),
    },
    {
      title: 'Payout Released',
      description: order.escrow?.escrow_status === 'RELEASED_TO_FARMER'
        ? `₹${order.grain_subtotal.toLocaleString('en-IN')} disbursed to Farmer UPI`
        : 'Immediate release upon buyer verification',
      icon: DollarSign,
      date: order.escrow?.released_at ? new Date(order.escrow.released_at).toLocaleDateString() : 'Auto-release',
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E2ECE2] shadow-xs">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-[#0F4A29]">Live Escrow & Order Lifecycle</h3>
          <p className="text-xs text-slate-500">
            Real-time milestone state tracking with automated smart contract release
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Order Status:</span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              order.order_status === 'DELIVERED_RELEASED'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : order.order_status === 'IN_TRANSIT'
                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {order.order_status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Progress Stepper (Desktop & Mobile Responsive) */}
      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((step, idx) => {
            const status = getStepStatus(idx);
            const Icon = step.icon;

            return (
              <div key={idx} className="relative flex md:flex-col items-start md:items-center gap-3">
                {/* Connector Line (Desktop) */}
                {idx < steps.length - 1 && (
                  <div
                    className={`hidden md:block absolute top-5 left-1/2 w-full h-1 -z-0 transition-colors ${
                      status === 'completed' && getStepStatus(idx + 1) !== 'pending'
                        ? 'bg-[#5DAE2C]'
                        : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Step Circle Icon */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 z-10 transition-all ${
                    status === 'completed'
                      ? 'bg-[#0F4A29] text-[#5DAE2C] ring-4 ring-[#EBF7EC]'
                      : status === 'current'
                      ? 'bg-[#5DAE2C] text-white ring-4 ring-[#EBF7EC] animate-pulse'
                      : 'bg-slate-100 text-slate-400 border border-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Step Text Info */}
                <div className="md:text-center min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-slate-400 block md:mb-0.5">
                    STEP 0{idx + 1} • {step.date}
                  </span>
                  <h4
                    className={`text-xs font-bold truncate ${
                      status === 'completed' || status === 'current'
                        ? 'text-[#0F4A29]'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5 max-w-[160px] md:mx-auto">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
