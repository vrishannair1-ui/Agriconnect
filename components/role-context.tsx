'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, Profile } from '@/types/database.types';
import { MOCK_PROFILES } from '@/lib/store/mock-data';

interface RoleContextType {
  currentRole: UserRole;
  currentProfile: Profile;
  switchRole: (role: UserRole) => void;
  availableRoles: { role: UserRole; label: string; org: string; icon: string }[];
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('bulk_buyer');
  const [currentProfile, setCurrentProfile] = useState<Profile>(MOCK_PROFILES.buyer_delhi);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('agriconnect_role');
      if (saved && (saved === 'bulk_buyer' || saved === 'farmer_fpo' || saved === 'platform_admin')) {
        setCurrentRole(saved as UserRole);
        if (saved === 'farmer_fpo') setCurrentProfile(MOCK_PROFILES.fpo_karnal);
        else if (saved === 'platform_admin') setCurrentProfile(MOCK_PROFILES.admin_platform);
        else setCurrentProfile(MOCK_PROFILES.buyer_delhi);
      }
    } catch {
      // ignore
    }
  }, []);

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    try {
      localStorage.setItem('agriconnect_role', role);
    } catch {
      // ignore
    }

    if (role === 'farmer_fpo') {
      setCurrentProfile(MOCK_PROFILES.fpo_karnal);
    } else if (role === 'platform_admin') {
      setCurrentProfile(MOCK_PROFILES.admin_platform);
    } else {
      setCurrentProfile(MOCK_PROFILES.buyer_delhi);
    }
  };

  const availableRoles: { role: UserRole; label: string; org: string; icon: string }[] = [
    {
      role: 'bulk_buyer',
      label: 'Bulk Buyer (Retailer/Procurement)',
      org: 'Swad Mega Retailers',
      icon: '🛒',
    },
    {
      role: 'farmer_fpo',
      label: 'Farmer / FPO Manager',
      org: 'Karnal Agro Producer Co.',
      icon: '🌾',
    },
    {
      role: 'platform_admin',
      label: 'Platform Admin & Escrow Officer',
      org: 'AgriConnect National Board',
      icon: '🛡️',
    },
  ];

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        currentProfile,
        switchRole,
        availableRoles,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
