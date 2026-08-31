'use client';

import React, { useState } from 'react';
import { Order } from '@/types/database.types';
import { ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Lock, KeyRound, Sparkles } from 'lucide-react';
import { Dialog } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface EscrowReleaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onSuccess: (updatedOrder: Order, payoutReference: string) => void;
}

export function EscrowReleaseModal({
  isOpen,
  onClose,
  order,
  onSuccess,
}: EscrowReleaseModalProps) {
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 6) {
      setError('Please enter a valid 6-digit delivery confirmation PIN.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/escrow/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify PIN');
      }

      // Confetti celebration
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5 },
          });
        });
      }

      onSuccess(data.order, data.payoutReference);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFillDemoPin = () => {
    setPin(order.delivery_verification_code);
    setError(null);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#0F4A29]" />
          <span>Confirm Delivery & Release Escrow</span>
        </div>
      }
      description={`Order #${order.order_number} • ${order.quantity_quintals} Quintals of ${order.listing?.crop_name}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmitPin} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Quality Confirmation Check */}
        <div className="bg-[#F7FCF8] p-3 rounded-xl border border-[#DCE8DC] space-y-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#5DAE2C] shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700 leading-snug">
              By entering this 6-digit confirmation code, you verify that you have received and physically inspected the grain lot specs (moisture, foreign matter, and bag count).
            </p>
          </div>
        </div>

        {/* Payout Info Notice */}
        <div className="bg-[#EBF7EC] p-3 rounded-xl border border-[#CDE9CE] text-xs text-[#0F4A29]">
          <div className="flex justify-between items-center font-bold mb-1">
            <span>Escrow Payout to Farmer FPO:</span>
            <span className="text-sm">₹{order.grain_subtotal.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-slate-600 text-[11px]">
            Beneficiary: <span className="font-semibold text-slate-800">{order.listing?.fpo?.organization_name}</span>
            <br />
            Destination: <span className="font-semibold text-slate-800">{order.listing?.fpo?.upi_id || 'FPO Bank Account'}</span>
          </p>
        </div>

        {/* PIN Input */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="pin" className="text-xs uppercase tracking-wider text-slate-600">
              Enter 6-Digit Confirmation PIN
            </Label>
            {/* Demo Helper Button */}
            <button
              type="button"
              onClick={handleAutoFillDemoPin}
              className="text-[11px] font-semibold text-[#0F4A29] hover:text-[#135D38] flex items-center gap-1 bg-[#EBF7EC] px-2 py-0.5 rounded border border-[#CDE9CE]"
            >
              <Sparkles className="w-3 h-3 text-[#5DAE2C]" />
              <span>Demo OTP: {order.delivery_verification_code}</span>
            </button>
          </div>

          <Input
            id="pin"
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="• • • • • •"
            className="text-center font-mono text-2xl tracking-[0.4em] font-bold h-14 border-[#0F4A29]/30 focus:border-[#0F4A29]"
            autoFocus
          />
          <p className="text-[11px] text-slate-500 text-center">
            The 6-digit PIN is provided on the delivery consignment receipt and buyer dashboard.
          </p>
        </div>

        {/* Actions */}
        <div className="pt-3 flex items-center justify-end gap-2.5">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="accent"
            isLoading={isLoading}
            className="gap-2 bg-[#5DAE2C] hover:bg-[#4C9123] text-white"
          >
            <Lock className="w-4 h-4" />
            <span>Verify & Release Payout</span>
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
