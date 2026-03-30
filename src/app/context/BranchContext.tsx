'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { removeAllItemsFromCart, selectCartItems } from '@/redux/features/cart-slice';
import { Store } from '@/types/smartsale';

interface BranchContextType {
  selectedBranch: Store | null;
  selectBranch: (store: Store) => void;
  clearBranch: () => void;
  hasSeenModal: boolean;
  setHasSeenModal: (seen: boolean) => void;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export function BranchProvider({ children }: { children: ReactNode }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const cartItems = useSelector(selectCartItems);
  const [selectedBranch, setSelectedBranch] = useState<Store | null>(null);
  const [hasSeenModal, setHasSeenModalState] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Initialize client-side state
  useEffect(() => {
    setIsClient(true);
    
    // Load from localStorage on mount
    const saved = localStorage.getItem('selectedBranch');
    if (saved) {
      try {
        setSelectedBranch(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved branch:', e);
      }
    }

    // Check if user has seen the modal
    const seenModal = localStorage.getItem('hasSeenBranchModal');
    setHasSeenModalState(seenModal === 'true');

    // Backfill saved branch with latest store payload (e.g. newly added gpsLocation)
    // so checkout delivery calculations work without forcing the user to reselect.
    (async () => {
      try {
        const savedRaw = localStorage.getItem('selectedBranch');
        if (!savedRaw) return;
        const savedBranch = JSON.parse(savedRaw) as Store;
        if (!savedBranch?.id) return;

        const response = await fetch('/api/stores');
        const data = await response.json();
        if (!data?.success || !Array.isArray(data.stores)) return;

        const latest = (data.stores as Store[]).find((s) => s.id === savedBranch.id);
        if (!latest) return;

        const merged: Store = {
          ...savedBranch,
          ...latest,
          contactInfo: {
            ...(savedBranch.contactInfo || {}),
            ...(latest.contactInfo || {}),
          },
        };

        setSelectedBranch(merged);
      } catch (e) {
        console.warn('Failed to refresh saved branch details:', e);
      }
    })();
  }, []);

  // Save to localStorage when branch changes
  useEffect(() => {
    if (isClient) {
      if (selectedBranch) {
        localStorage.setItem('selectedBranch', JSON.stringify(selectedBranch));
      } else {
        localStorage.removeItem('selectedBranch');
      }
    }
  }, [selectedBranch, isClient]);

  const selectBranch = (store: Store) => {
    // If user is switching to a different branch and has items in cart, show confirmation
    if (selectedBranch && selectedBranch.id !== store.id && cartItems.length > 0) {
      const confirmed = window.confirm(
        `Switching branches will clear your current cart (${cartItems.length} item${cartItems.length > 1 ? 's' : ''}). \n\nDo you want to proceed? You'll be redirected to the menu to browse the new branch's products.`
      );
      
      if (!confirmed) {
        return; // User cancelled, don't switch branches
      }
      
      // User confirmed - clear cart and redirect to menu
      dispatch(removeAllItemsFromCart());
      
      // Redirect to menu after a brief delay to show the branch switch
      setTimeout(() => {
        router.push('/shop-with-sidebar');
      }, 500);
    }
    
    setSelectedBranch(store);
    // Mark modal as seen when branch is selected
    setHasSeenModal(true);
  };

  const clearBranch = () => {
    setSelectedBranch(null);
    if (isClient) {
      localStorage.removeItem('selectedBranch');
    }
  };

  const setHasSeenModal = (seen: boolean) => {
    setHasSeenModalState(seen);
    if (isClient) {
      localStorage.setItem('hasSeenBranchModal', seen.toString());
    }
  };

  return (
    <BranchContext.Provider value={{ selectedBranch, selectBranch, clearBranch, hasSeenModal, setHasSeenModal }}>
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
