'use client';

import { useState, useEffect } from 'react';
import { useBranch } from '@/app/context/BranchContext';
import { Store } from '@/types/smartsale';

interface BranchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BranchModal({ isOpen, onClose }: BranchModalProps) {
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
          setStores(data.stores);
        } else {
          setError('Failed to load stores');
        }
      } catch (err) {
        console.error('Error fetching stores:', err);
        setError('Failed to load stores. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (isOpen) {
      fetchStores();
    }
  }, [isOpen]);

  const handleSelectBranch = (store: Store) => {
    selectBranch(store);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Select Your Branch</h2>
            <p className="text-gray-600 text-sm mt-1">Choose a location to view menu and place orders</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600">Loading branches...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              >
                Retry
              </button>
            </div>
          ) : stores.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No branches available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stores.map((store) => {
                const isClosed = store.orderingOpen === false;
                const isSelected = selectedBranch?.id === store.id;

                return (
                <div
                  key={store.id}
                  className={`border-2 rounded-lg p-5 transition-all ${
                    isClosed
                      ? 'border-amber-300 bg-amber-50/40 cursor-not-allowed opacity-90'
                      : `cursor-pointer hover:shadow-lg ${
                          isSelected
                            ? 'border-primary bg-primary/5 shadow-md'
                            : 'border-gray-200 hover:border-primary/50'
                        }`
                  }`}
                  onClick={() => {
                    handleSelectBranch(store);
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900">{store.name}</h3>
                    {isClosed ? (
                      <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs rounded-full font-semibold">
                        Temporarily Closed
                      </span>
                    ) : isSelected ? (
                      <span className="px-3 py-1 bg-primary text-white text-xs rounded-full font-semibold">
                        ✓ Selected
                      </span>
                    ) : null}
                  </div>

                  {store.contactInfo?.phone && (
                    <p className="text-gray-600 text-sm mb-2">
                      {store.contactInfo.phone}
                    </p>
                  )}

                  {store.contactInfo?.address && (
                    <p className="text-gray-600 text-sm mb-2">
                      {store.contactInfo.address}
                    </p>
                  )}

                  {store.inventory && (
                    <p className="text-gray-500 text-xs mb-3">
                      {store.inventory.count} items available
                    </p>
                  )}

                  {isClosed && (
                    <p className="text-amber-700 text-xs mb-3 font-medium">
                      Opening soon. This branch is currently unavailable for online orders.
                    </p>
                  )}

                  <button
                    className={`w-full py-2.5 px-4 rounded-lg font-semibold transition-colors ${
                      isClosed
                        ? 'bg-amber-200 text-amber-800 hover:bg-amber-300'
                        : isSelected
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectBranch(store);
                    }}
                  >
                    {isClosed ? 'Opening Soon' : isSelected ? 'Selected ✓' : 'Select This Branch'}
                  </button>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
