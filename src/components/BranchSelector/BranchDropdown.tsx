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
        className={`flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl transition-all duration-200 text-[13px] sm:text-sm font-black w-full sm:w-auto ${
          selectedBranch
            ? 'bg-white border-2 border-[#16a34a] text-[#16a34a] shadow-[0_10px_22px_rgba(15,23,42,0.12)] hover:border-[#D4AF37] hover:text-[#D4AF37]'
            : 'bg-white border-2 border-[#D7DCE4] text-[#1C274C] hover:border-[#1C274C] shadow-[0_8px_20px_rgba(15,23,42,0.08)]'
        }`}
        aria-label="Select branch"
        style={{
          minWidth: '0',
          minHeight: '54px',
          justifyContent: 'space-between'
        }}
      >
        <div className="flex items-center gap-2 sm:gap-2.5 flex-1 min-w-0">
          <svg className="w-4 h-4 sm:w-[18px] sm:h-[18px] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate text-left leading-tight">
            {selectedBranch ? selectedBranch.name : 'Select Branch'}
          </span>
        </div>
        <svg
          className={`w-4 h-4 sm:w-[18px] sm:h-[18px] flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 sm:right-0 mt-3 w-full sm:w-80 bg-white rounded-[24px] shadow-[0_20px_45px_rgba(15,23,42,0.18)] border border-[#E8ECF2] z-[200] max-h-96 overflow-y-auto overflow-hidden">
          {loading ? (
            <div className="p-6 text-center">
              <div className="inline-block w-6 h-6 border-2 border-[#1C274C] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600 text-sm font-bold mt-3">Loading branches...</p>
            </div>
          ) : stores.length === 0 ? (
            <div className="p-6 text-center text-gray-600 text-sm font-bold">No branches available</div>
          ) : (
            <div className="py-2">
              <div className="px-5 py-3 border-b border-gray-100 bg-[#F9FAFB]">
                <p className="text-[11px] font-black text-gray-500 uppercase tracking-[0.18em]">Choose Branch</p>
              </div>
              {stores.map((store) => {
                const isClosed = store.orderingOpen === false;
                const isSelected = selectedBranch?.id === store.id;

                return (
                <button
                  key={store.id}
                  onClick={() => handleSelectBranch(store)}
                  className={`w-full text-left px-5 py-4 transition-colors flex items-center justify-between ${
                    isClosed
                      ? 'bg-amber-50 hover:bg-amber-100'
                      : `${isSelected ? 'bg-[#F4F7FB]' : ''} hover:bg-[#F9FAFB]`
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className={`font-black text-sm truncate ${
                      isClosed
                        ? 'text-amber-800'
                        : isSelected
                        ? 'text-[#1C274C]'
                        : 'text-gray-900'
                    }`}>
                      {store.name}
                    </p>
                    {isClosed && (
                      <p className="text-xs text-amber-700 font-semibold truncate mt-1">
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
                    <svg className="w-5 h-5 text-[#D4AF37] flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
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
