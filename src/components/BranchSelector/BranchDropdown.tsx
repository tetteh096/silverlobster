'use client';

import { useState, useEffect, useRef } from 'react';
import { useBranch } from '@/app/context/BranchContext';
import { Store } from '@/types/smartsale';

export default function BranchDropdown() {
  const { selectBranch, selectedBranch } = useBranch();
  const [stores, setStores] = useState<Store[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchStores() {
      try {
        setLoading(true);
        const response = await fetch('/api/stores');
        const data = await response.json();

        if (data.success && data.stores) {
          setStores(data.stores);
        }
      } catch (err) {
        console.error('Error fetching stores:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchStores();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectBranch = (store: Store) => {
    selectBranch(store);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full sm:w-auto" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg transition-all duration-200 text-xs sm:text-sm font-semibold w-full sm:w-auto ${
          selectedBranch
            ? 'bg-yellow-500 text-black hover:bg-yellow-600 shadow-md border-2 border-yellow-500'
            : 'bg-white border-2 border-gray-400 text-gray-800 hover:border-yellow-500 hover:bg-yellow-500 hover:text-black shadow-sm'
        }`}
        aria-label="Select branch"
        style={{
          minWidth: '140px',
          justifyContent: 'space-between'
        }}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate text-left">
            {selectedBranch ? selectedBranch.name : 'Select Branch'}
          </span>
        </div>
        <svg
          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 sm:right-0 mt-2 w-full sm:w-72 bg-white rounded-lg shadow-xl border-2 border-gray-200 z-[200] max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center">
              <div className="inline-block w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600 text-sm mt-2">Loading...</p>
            </div>
          ) : stores.length === 0 ? (
            <div className="p-4 text-center text-gray-600 text-sm">No branches available</div>
          ) : (
            <div className="py-2">
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="text-xs font-semibold text-gray-500 uppercase">Select Branch</p>
              </div>
              {stores.map((store) => {
                const isClosed = store.orderingOpen === false;
                const isSelected = selectedBranch?.id === store.id;

                return (
                <button
                  key={store.id}
                  onClick={() => handleSelectBranch(store)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-center justify-between ${
                    isClosed
                      ? 'bg-amber-50 hover:bg-amber-100'
                      : `${isSelected ? 'bg-yellow-100' : ''} hover:bg-yellow-50`
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm truncate ${
                      isClosed
                        ? 'text-amber-800'
                        : isSelected
                        ? 'text-yellow-700'
                        : 'text-gray-900'
                    }`}>
                      {store.name}
                    </p>
                    {isClosed && (
                      <p className="text-xs text-amber-700 truncate mt-1">
                        Opening soon
                      </p>
                    )}
                    {store.contactInfo?.address && (
                      <p className="text-xs text-gray-500 truncate mt-1">{store.contactInfo.address}</p>
                    )}
                  </div>
                  {isClosed ? (
                    <span className="text-xs font-semibold text-amber-700 ml-2">Closed</span>
                  ) : isSelected ? (
                    <svg className="w-5 h-5 text-yellow-600 flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : null}
                </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
