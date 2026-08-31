import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Truck, Award, Database, Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#082414] text-slate-300 border-t border-[#0F4A29]">
      {/* Value Pillars */}
      <div className="border-b border-[#135D38]/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0F4A29]/40 border border-[#135D38]/40">
              <div className="p-2.5 rounded-lg bg-[#5DAE2C]/20 text-[#5DAE2C]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Escrow Protection</h4>
                <p className="text-xs text-emerald-200/80">Funds released only upon buyer quality sign-off</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0F4A29]/40 border border-[#135D38]/40">
              <div className="p-2.5 rounded-lg bg-[#5DAE2C]/20 text-[#5DAE2C]">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Agmarknet Live Index</h4>
                <p className="text-xs text-emerald-200/80">Real-time benchmark pricing across 180+ Mandis</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0F4A29]/40 border border-[#135D38]/40">
              <div className="p-2.5 rounded-lg bg-[#5DAE2C]/20 text-[#5DAE2C]">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Grade-Certified Lots</h4>
                <p className="text-xs text-emerald-200/80">Lab tested moisture %, foreign matter & purity</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0F4A29]/40 border border-[#135D38]/40">
              <div className="p-2.5 rounded-lg bg-[#5DAE2C]/20 text-[#5DAE2C]">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Direct Freight Logistics</h4>
                <p className="text-xs text-emerald-200/80">Farmgate to warehouse transport tracking</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Branding */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Logo & Vision */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-white">
                <Image
                  src="/agriconnect-brand-logo.png"
                  alt="AgriConnect Logo"
                  fill
                  sizes="40px"
                  className="object-contain"
                />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                agri<span className="text-[#5DAE2C]">connect</span>
              </span>
            </div>
            <p className="text-xs text-emerald-200/80 leading-relaxed max-w-sm">
              India&apos;s leading Direct-to-Buyer agricultural trading and milestone escrow platform.
              Empowering Farmer Producer Organizations (FPOs) and bulk food buyers with verified quality,
              transparent Mandi rates, and zero-risk payments.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <span>🌾 12,000+ Farmers Onboarded</span>
              <span>•</span>
              <span>🔒 ₹48 Cr+ Escrow Cleared</span>
            </div>
          </div>

          {/* Grain Categories */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Commodities</h5>
            <ul className="space-y-2 text-xs text-emerald-200/80">
              <li><Link href="/marketplace?category=rice" className="hover:text-white transition-colors">Basmati & Non-Basmati Rice</Link></li>
              <li><Link href="/marketplace?category=wheat" className="hover:text-white transition-colors">Sharbati & Lokwan Wheat</Link></li>
              <li><Link href="/marketplace?category=pulses" className="hover:text-white transition-colors">Toor, Chana & Moong Dal</Link></li>
              <li><Link href="/marketplace?category=coarse_grains" className="hover:text-white transition-colors">Organic Ragi & Millets</Link></li>
              <li><Link href="/marketplace?category=oilseeds" className="hover:text-white transition-colors">Mustard & Soybeans</Link></li>
            </ul>
          </div>

          {/* Quick Access */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Platform</h5>
            <ul className="space-y-2 text-xs text-emerald-200/80">
              <li><Link href="/marketplace" className="hover:text-white transition-colors">Marketplace Catalog</Link></li>
              <li><Link href="/dashboard/fpo/new-listing" className="hover:text-white transition-colors">Post Grain Lot (FPO)</Link></li>
              <li><Link href="/dashboard/fpo" className="hover:text-white transition-colors">FPO Payout Dashboard</Link></li>
              <li><Link href="/orders" className="hover:text-white transition-colors">Order & Escrow Tracking</Link></li>
              <li><Link href="/admin/escrow" className="hover:text-white transition-colors">Admin Escrow Ledger</Link></li>
            </ul>
          </div>

          {/* Support & Compliance */}
          <div>
            <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Governance</h5>
            <ul className="space-y-2 text-xs text-emerald-200/80">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5DAE2C]" />
                <span>e-NAM & APMC Interop</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-[#5DAE2C]" />
                <span>NABL Quality Standards</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#5DAE2C]" />
                <span>New Delhi, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#5DAE2C]" />
                <span>1800-AGRI-CONNECT</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-[#135D38]/50 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} AgriConnect Marketplace. Connecting Farms. Empowering Futures.</p>
          <div className="flex items-center gap-4 mt-3 sm:mt-0">
            <span className="text-emerald-400/80 font-medium">Secured with Razorpay Escrow Simulation</span>
            <span>•</span>
            <span>Privacy & Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
