'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Store } from '@/types/smartsale';

interface BranchContextType {
  selectedBranch: Store | null;
  selectBranch: (store: Store) => void;
  clearBranch: () => void;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export function BranchProvider({ children }: { children: ReactNode }) {
  const [selectedBranch, setSelectedBranch] = useState<Store | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('selectedBranch');
    if (saved) {
      try {
        setSelectedBranch(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved branch:', e);
      }
    }
  }, []);

  // Save to localStorage when branch changes
  useEffect(() => {
    if (selectedBranch) {
      localStorage.setItem('selectedBranch', JSON.stringify(selectedBranch));
    } else {
      localStorage.removeItem('selectedBranch');
    }
  }, [selectedBranch]);

  const selectBranch = (store: Store) => {
    setSelectedBranch(store);
  };

  const clearBranch = () => {
    setSelectedBranch(null);
    localStorage.removeItem('selectedBranch');
  };

  return (
    <BranchContext.Provider value={{ selectedBranch, selectBranch, clearBranch }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const context = useContext(BranchContext);
  if (context === undefined) {
    throw new Error('useBranch must be used within a BranchProvider');
  }
  return context;
}
