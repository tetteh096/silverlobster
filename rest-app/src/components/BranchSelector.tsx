'use client';

import { useState, useEffect } from 'react';
import { useBranch } from '@/context/BranchContext';
import { Store } from '@/types';

interface BranchSelectorProps {
  inline?: boolean; // If true, don't wrap in section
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
    // If inline, the menu will automatically update, no need to scroll
    if (!inline) {
      setTimeout(() => {
        const menuSection = document.getElementById('menu');
        if (menuSection) {
          menuSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  const branchCards = stores.length > 0 ? (
    <div className="grid-list" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginTop: inline ? '1rem' : '3rem' }}>
      {stores.map((store) => (
        <div
          key={store.id}
          className={`menu-card hover:card ${selectedBranch?.id === store.id ? 'selected' : ''}`}
          style={{
            cursor: 'pointer',
            border: selectedBranch?.id === store.id ? '2px solid var(--gold-crayola)' : '1px solid rgba(255, 255, 255, 0.1)',
            transition: 'all 0.3s ease',
          }}
          onClick={() => handleSelectBranch(store)}
        >
          <div style={{ padding: '1.5rem' }}>
            <div className="title-wrapper" style={{ marginBottom: '1rem' }}>
              <h3 className="title-3">
                <span className="card-title">{store.name}</span>
              </h3>
              {selectedBranch?.id === store.id && (
                <span className="badge label-1" style={{ backgroundColor: 'var(--gold-crayola)', color: 'var(--smoky-black-1)' }}>
                  Selected
                </span>
              )}
            </div>

            {store.contactInfo?.phone && (
              <p className="card-text label-1" style={{ marginBottom: '0.5rem' }}>
                📱 {store.contactInfo.phone}
              </p>
            )}

            {store.contactInfo?.address && (
              <p className="card-text label-1" style={{ marginBottom: '0.5rem' }}>
                📍 {store.contactInfo.address}
              </p>
            )}

            {store.inventory && (
              <p className="card-text label-1" style={{ marginBottom: '1rem', color: 'var(--quick-silver)' }}>
                {store.inventory.count} items available
              </p>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
              onClick={(e) => {
                e.stopPropagation();
                handleSelectBranch(store);
              }}
            >
              {selectedBranch?.id === store.id ? 'Selected' : 'Select Branch'}
            </button>
          </div>
        </div>
      ))}
    </div>
  ) : null;

  if (loading) {
    const loadingContent = (
      <div className="text-center" style={{ padding: inline ? '2rem 0' : '3rem 0' }}>
        <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-quick-silver">Loading branches...</p>
      </div>
    );
    return inline ? loadingContent : (
      <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="container">{loadingContent}</div>
      </section>
    );
  }

  if (error) {
    const errorContent = (
      <div className="text-center" style={{ padding: inline ? '2rem 0' : '3rem 0' }}>
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          Retry
        </button>
      </div>
    );
    return inline ? errorContent : (
      <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="container">{errorContent}</div>
      </section>
    );
  }

  if (stores.length === 0) {
    const emptyContent = (
      <div className="text-center" style={{ padding: inline ? '2rem 0' : '3rem 0' }}>
        <p className="text-quick-silver">No branches available at the moment.</p>
      </div>
    );
    return inline ? emptyContent : (
      <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="container">{emptyContent}</div>
      </section>
    );
  }

  const mainContent = (
    <div className={inline ? '' : 'container'}>
      {!inline && (
        <>
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '3rem',
            padding: '2rem',
            backgroundColor: 'rgba(212, 175, 55, 0.1)',
            borderRadius: '8px',
            border: '1px solid var(--gold-crayola)'
          }}>
            <p className="section-subtitle label-2" style={{ fontSize: '1.2rem', color: 'var(--gold-crayola)', marginBottom: '0.5rem' }}>
              📍 STEP 1: Choose Your Location
            </p>
            <h2 className="headline-1 section-title" style={{ marginBottom: '1rem', fontSize: '2.5rem' }}>Select Your Branch</h2>
            <p style={{ color: 'var(--quick-silver)', fontSize: '1.1rem' }}>
              Please select a branch to view available menu items and place your order
            </p>
          </div>
        </>
      )}
      {inline && (
        <div className="text-center mb-6">
          <p className="text-quick-silver mb-4" style={{ fontSize: '1.1rem' }}>📍 Please select a branch to view the menu</p>
        </div>
      )}
      {branchCards}
      {selectedBranch && !inline && (
        <div className="text-center" style={{ marginTop: '2rem' }}>
          <p className="text-quick-silver">
            Selected: <span className="text-gold">{selectedBranch.name}</span>
          </p>
          <p className="text-quick-silver" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Scroll down to view the menu
          </p>
        </div>
      )}
    </div>
  );

  return inline ? mainContent : (
    <section 
      className="section" 
      id="branch-selector" 
      style={{ 
        backgroundColor: 'var(--eerie-black-2)', 
        padding: '5rem 0',
        minHeight: 'auto',
        borderTop: '2px solid var(--gold-crayola)',
        borderBottom: '2px solid var(--gold-crayola)',
      }}
    >
      {mainContent}
    </section>
  );
}
