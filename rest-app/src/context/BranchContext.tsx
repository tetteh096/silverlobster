'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Store } from '@/types';

interface BranchContextType {
  selectedBranch: Store | null;
  selectBranch: (branch: Store) => void;
  clearBranch: () => void;
  isLoading: boolean;
  error: string | null;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

const BRANCH_STORAGE_KEY = 'selectedBranch';

export function BranchProvider({ children }: { children: ReactNode }) {
  const [selectedBranch, setSelectedBranch] = useState<Store | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load branch from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(BRANCH_STORAGE_KEY);
      if (stored) {
        const branch = JSON.parse(stored);
        setSelectedBranch(branch);
      }
    } catch (error) {
      console.error('Failed to load branch from storage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectBranch = (branch: Store) => {
    try {
      setSelectedBranch(branch);
      localStorage.setItem(BRANCH_STORAGE_KEY, JSON.stringify(branch));
    } catch (error) {
      console.error('Failed to save branch to storage:', error);
    }
  };

  const clearBranch = () => {
    setSelectedBranch(null);
    localStorage.removeItem(BRANCH_STORAGE_KEY);
  };

  return (
    <BranchContext.Provider
      value={{
        selectedBranch,
        selectBranch,
        clearBranch,
        isLoading,
        error: null,
      }}
    >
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
