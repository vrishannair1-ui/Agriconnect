'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useRole } from './role-context';
import { UserRole } from '@/types/database.types';
import {
  ShieldCheck,
  ShoppingBag,
  PlusCircle,
  LayoutDashboard,
  FileText,
  ChevronDown,
  Menu,
  X,
  Sprout,
  Check,
  Building2,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from './ui/button';

export function Navbar() {
  const pathname = usePathname();
  const { currentRole, currentProfile, switchRole, availableRoles } = useRole();
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  // Close role dropdown on outside click or escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (roleMenuRef.current && !roleMenuRef.current.contains(event.target as Node)) {
        setIsRoleMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsRoleMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    if (isRoleMenuOpen || isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRoleMenuOpen, isMobileMenuOpen]);

  // Lock body scroll when mobile sheet is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  // Role-Aware Dynamic Navigation configuration
  const getNavLinks = (role: UserRole) => {
    switch (role) {
      case 'farmer_fpo':
        return [
          { href: '/dashboard/fpo', label: 'FPO Dashboard', icon: LayoutDashboard },
          { href: '/dashboard/fpo/new-listing', label: 'List Grain Lot', icon: PlusCircle },
          { href: '/orders', label: 'Orders & Escrow', icon: ShieldCheck },
          { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
        ];
      case 'platform_admin':
        return [
          { href: '/admin/escrow', label: 'Admin Ledger', icon: FileText },
          { href: '/orders', label: 'All Orders & Escrow', icon: ShieldCheck },
          { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
        ];
      case 'bulk_buyer':
      default:
        return [
          { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
          { href: '/orders', label: 'My Orders & Escrow', icon: ShieldCheck },
        ];
    }
  };

  const navLinks = getNavLinks(currentRole);

  // Helper for role icon & label metadata
  const getRoleMeta = (role: UserRole) => {
    switch (role) {
      case 'farmer_fpo':
        return {
          icon: Sprout,
          badgeLabel: 'Farmer / FPO',
          iconBg: 'bg-[#EBF7EC] text-[#0F4A29]',
          borderCol: 'border-[#CDE9CE]',
        };
      case 'platform_admin':
        return {
          icon: ShieldCheck,
          badgeLabel: 'Admin Officer',
          iconBg: 'bg-emerald-900 text-emerald-100',
          borderCol: 'border-emerald-700',
        };
      case 'bulk_buyer':
      default:
        return {
          icon: Building2,
          badgeLabel: 'Bulk Buyer',
          iconBg: 'bg-emerald-100 text-emerald-800',
          borderCol: 'border-emerald-200',
        };
    }
  };

  const currentRoleMeta = getRoleMeta(currentRole);
  const CurrentRoleIcon = currentRoleMeta.icon;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6EEE6] bg-white/95 backdrop-blur-md transition-all shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-[#5DAE2C]/50 rounded-lg pr-2">
            <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-[#F4F8F4] border border-[#E2ECE2] p-1 group-hover:border-[#5DAE2C] transition-colors shadow-2xs">
              <Image
                src="/agriconnect-brand-logo.png"
                alt="AgriConnect Logo"
                fill
                sizes="36px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-[#0F4A29] leading-tight">
                agri<span className="text-[#5DAE2C]">connect</span>
              </span>
              <span className="text-[9px] font-medium text-emerald-800 tracking-wider uppercase -mt-0.5">
                Farm Direct
              </span>
            </div>
          </Link>

          {/* Desktop Dynamic Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#EBF7EC] text-[#0F4A29] font-semibold border border-[#D5EBD7]/80 shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F4A29] hover:bg-[#F4F8F4] border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#0F4A29]' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Persona Switcher & Contextual CTA */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Persona Switcher Pill */}
            <div className="relative" ref={roleMenuRef}>
              <button
                type="button"
                onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                aria-expanded={isRoleMenuOpen}
                aria-haspopup="true"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isRoleMenuOpen
                    ? 'border-[#5DAE2C] bg-[#EBF7EC] ring-2 ring-[#5DAE2C]/20 shadow-xs'
                    : 'border-[#DFEADF] bg-[#F7FAF7] hover:bg-[#EEF6EF] hover:border-[#CFE2D0]'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg ${currentRoleMeta.iconBg} flex items-center justify-center shadow-2xs`}>
                  <CurrentRoleIcon className="w-4 h-4" />
                </div>
                <div className="flex flex-col pr-1">
                  <span className="text-xs font-bold text-[#0F4A29] leading-tight">
                    {currentProfile.full_name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] font-medium text-emerald-700 leading-none mt-0.5">
                    {currentRoleMeta.badgeLabel}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    isRoleMenuOpen ? 'rotate-180 text-[#0F4A29]' : ''
                  }`}
                />
              </button>

              {/* Sleek Floating Popover */}
              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-xl border border-[#E2ECE2] p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* Current Active Profile Header */}
                  <div className="p-3 bg-[#F7FAF7] rounded-xl border border-[#E8EFE8] mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl ${currentRoleMeta.iconBg} flex items-center justify-center font-bold shadow-2xs`}>
                        <CurrentRoleIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {currentProfile.full_name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {currentProfile.organization_name || 'Direct Agriculture Network'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Persona Switcher Title */}
                  <div className="px-2 py-1 flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Simulate Role Persona</span>
                    <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                  </div>

                  {/* Available Role Options */}
                  <div className="space-y-1 mt-1">
                    {availableRoles.map((item) => {
                      const isSelected = currentRole === item.role;
                      const meta = getRoleMeta(item.role);
                      const IconComponent = meta.icon;

                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => {
                            switchRole(item.role);
                            setIsRoleMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#EBF7EC] text-[#0F4A29] font-bold border border-[#CDE9CE]'
                              : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                          }`}
                        >
                          <div className={`w-7 h-7 rounded-lg ${meta.iconBg} flex items-center justify-center shrink-0`}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 leading-tight">{item.label}</p>
                            <p className="text-[11px] text-slate-500 truncate">{item.org}</p>
                          </div>
                          {isSelected && (
                            <div className="w-5 h-5 rounded-full bg-[#5DAE2C] text-white flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Contextual Action CTA */}
            {currentRole === 'farmer_fpo' ? (
              <Link href="/dashboard/fpo/new-listing">
                <Button size="sm" variant="accent" className="gap-1.5 shadow-2xs font-semibold px-3.5">
                  <PlusCircle className="w-4 h-4" /> List Lot
                </Button>
              </Link>
            ) : currentRole === 'platform_admin' ? (
              <Link href="/admin/escrow">
                <Button size="sm" variant="primary" className="gap-1.5 shadow-2xs font-semibold px-3.5">
                  <FileText className="w-4 h-4" /> Admin Ledger
                </Button>
              </Link>
            ) : (
              <Link href="/marketplace">
                <Button size="sm" variant="primary" className="gap-1.5 shadow-2xs font-semibold px-3.5">
                  <ShoppingBag className="w-4 h-4" /> Explore Marketplace
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Trigger Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
              className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Sheet */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col p-5 border-l border-slate-100 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="relative w-7 h-7 rounded-lg overflow-hidden bg-[#F4F8F4] border border-[#E2ECE2] p-1">
                  <Image
                    src="/agriconnect-brand-logo.png"
                    alt="AgriConnect Logo"
                    fill
                    sizes="28px"
                    className="object-contain"
                  />
                </div>
                <span className="text-lg font-extrabold text-[#0F4A29]">
                  agri<span className="text-[#5DAE2C]">connect</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile & Active Persona Badge */}
            <div className="my-4 p-3 bg-[#F7FAF7] rounded-xl border border-[#E8EFE8]">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg ${currentRoleMeta.iconBg} flex items-center justify-center`}>
                  <CurrentRoleIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {currentProfile.full_name}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    {currentRoleMeta.badgeLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Persona Switcher for Mobile */}
            <div className="mb-4">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Switch Persona:
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {availableRoles.map((item) => {
                  const isSelected = currentRole === item.role;
                  const meta = getRoleMeta(item.role);
                  const IconComp = meta.icon;

                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => {
                        switchRole(item.role);
                      }}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl text-center border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EBF7EC] border-[#5DAE2C] text-[#0F4A29] font-bold shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <IconComp className="w-4 h-4 mb-1" />
                      <span className="text-[9px] leading-tight">
                        {item.role === 'bulk_buyer'
                          ? 'Buyer'
                          : item.role === 'farmer_fpo'
                          ? 'FPO'
                          : 'Admin'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Navigation Links */}
            <div className="space-y-1 flex-1 overflow-y-auto">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Navigation:
              </p>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive =
                  pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#EBF7EC] text-[#0F4A29] font-bold border border-[#D5EBD7]'
                        : 'text-slate-700 hover:bg-[#F4F8F4] hover:text-[#0F4A29]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#0F4A29]' : 'text-slate-400'}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Bottom Mobile Action CTA */}
            <div className="pt-4 border-t border-slate-100 mt-auto">
              {currentRole === 'farmer_fpo' ? (
                <Link
                  href="/dashboard/fpo/new-listing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button size="md" variant="accent" className="w-full gap-2 font-semibold">
                    <PlusCircle className="w-4 h-4" /> Create New Lot
                  </Button>
                </Link>
              ) : currentRole === 'platform_admin' ? (
                <Link
                  href="/admin/escrow"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button size="md" variant="primary" className="w-full gap-2 font-semibold">
                    <FileText className="w-4 h-4" /> Admin Ledger
                  </Button>
                </Link>
              ) : (
                <Link
                  href="/marketplace"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button size="md" variant="primary" className="w-full gap-2 font-semibold">
                    <ShoppingBag className="w-4 h-4" /> Browse Marketplace
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

