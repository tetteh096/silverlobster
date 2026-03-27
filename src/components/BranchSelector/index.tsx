'use client';

import { useState, useEffect } from 'react';
import { useBranch } from '@/app/context/BranchContext';
import { Store } from '@/types/smartsale';

interface BranchSelectorProps {
  inline?: boolean;
}

export default function BranchSelector({ inline = false }: BranchSelectorProps) {
  const { selectBranch, selectedBranch } = useBranch();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStores() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/stores');
        const data = await response.json();

        if (data.success && data.stores) {
          console.log('✅ Stores loaded:', data.stores.length, 'stores');
          setStores(data.stores);
        } else {
          console.error('❌ Failed to load stores:', data);
          setError('Failed to load stores');
        }
      } catch (err) {
        console.error('Error fetching stores:', err);
        setError('Failed to load stores. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchStores();
  }, []);

  const handleSelectBranch = (store: Store) => {
    selectBranch(store);
    if (!inline) {
      setTimeout(() => {
        const menuSection = document.getElementById('menu');
        if (menuSection) {
          menuSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600">Loading branches...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-primary text-white rounded hover:bg-primary-dark"
        >
          Retry
        </button>
      </div>
    );
  }

  if (stores.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No branches available at the moment.</p>
      </div>
    );
  }

  return (
    <section className={`${inline ? '' : 'py-16 bg-gray-50'}`}>
      <div className="container mx-auto px-4">
        {!inline && (
          <div className="text-center mb-12">
            <p className="text-primary text-lg font-semibold mb-2">STEP 1: Choose Your Location</p>
            <h2 className="text-4xl font-bold mb-4">Select Your Branch</h2>
            <p className="text-gray-600 text-lg">
              Please select a branch to view available menu items and place your order
            </p>
          </div>
        )}
        {inline && (
          <div className="text-center mb-6">
            <p className="text-gray-700 text-lg mb-4">Please select a branch to view the menu</p>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => {
            const isClosed = store.orderingOpen === false;
            const isSelected = selectedBranch?.id === store.id;

            return (
            <div
              key={store.id}
              className={`bg-white rounded-lg shadow-md p-6 transition-all ${
                isClosed
                  ? 'border border-amber-300 bg-amber-50/40 cursor-not-allowed opacity-90'
                  : `cursor-pointer hover:shadow-lg ${
                      isSelected
                        ? 'ring-2 ring-primary border-2 border-primary'
                        : 'border border-gray-200'
                    }`
              }`}
              onClick={() => {
                handleSelectBranch(store);
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{store.name}</h3>
                {isClosed ? (
                  <span className="px-3 py-1 bg-amber-100 text-amber-700 text-sm rounded-full font-semibold">
                    Temporarily Closed
                  </span>
                ) : isSelected ? (
                  <span className="px-3 py-1 bg-primary text-white text-sm rounded-full">
                    Selected
                  </span>
                ) : null}
              </div>

              {store.contactInfo?.phone && (
                <p className="text-gray-600 mb-2">{store.contactInfo.phone}</p>
              )}

              {store.contactInfo?.address && (
                <p className="text-gray-600 mb-2">{store.contactInfo.address}</p>
              )}

              {store.inventory && (
                <p className="text-gray-500 text-sm mb-4">
                  {store.inventory.count} items available
                </p>
              )}

              {isClosed && (
                <p className="text-amber-700 text-sm mb-4 font-medium">
                  Opening soon. This branch is currently unavailable for online orders.
                </p>
              )}

              <button
                className={`w-full py-2 px-4 rounded font-semibold transition-colors ${
                  isClosed
                    ? 'bg-amber-200 text-amber-800 hover:bg-amber-300'
                    : isSelected
                    ? 'bg-primary text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectBranch(store);
                }}
              >
                {isClosed ? 'Opening Soon' : isSelected ? 'Selected' : 'Select Branch'}
              </button>
            </div>
            );
          })}
        </div>
        {selectedBranch && !inline && (
          <div className="text-center mt-8">
            <p className="text-gray-600">
              Selected: <span className="font-semibold text-primary">{selectedBranch.name}</span>
            </p>
            <p className="text-gray-500 text-sm mt-2">Scroll down to view the menu</p>
          </div>
        )}
      </div>
    </section>
  );
}
