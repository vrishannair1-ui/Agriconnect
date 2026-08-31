import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, PlusCircle, ShieldCheck, Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-[#F8FAF8] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-3xl border border-[#DCE8DC] shadow-sm">
        <div className="relative w-20 h-20 mx-auto rounded-2xl overflow-hidden bg-[#EBF7EC] p-3 flex items-center justify-center">
          <Image
            src="/agriconnect-brand-logo.png"
            alt="AgriConnect Logo"
            fill
            className="object-contain p-2"
          />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#5DAE2C] bg-[#EBF7EC] px-3 py-1 rounded-full border border-[#CDE9CE]">
            404 • Page Not Found
          </span>
          <h1 className="text-2xl font-black text-[#0F4A29]">
            Let&apos;s Get You Back to the Farm!
          </h1>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            The page you requested doesn&apos;t exist. Choose one of the quick destinations below to continue:
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <Link href="/marketplace" className="block">
            <Button variant="primary" className="w-full gap-2 text-xs font-bold">
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Grain Marketplace</span>
            </Button>
          </Link>

          <Link href="/dashboard/fpo/new-listing" className="block">
            <Button variant="accent" className="w-full gap-2 text-xs font-bold bg-[#5DAE2C] hover:bg-[#4C9123] text-white">
              <PlusCircle className="w-4 h-4" />
              <span>List Grain Lot (FPO)</span>
            </Button>
          </Link>

          <Link href="/orders" className="block">
            <Button variant="outline" className="w-full gap-2 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>View Orders & Escrow</span>
            </Button>
          </Link>

          <Link href="/" className="block">
            <Button variant="ghost" className="w-full gap-2 text-xs">
              <Home className="w-4 h-4" />
              <span>Return to Homepage</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
