'use client';

import { useEffect, useState } from 'react';
import { useBranch } from '@/app/context/BranchContext';
import BranchModal from './BranchModal';

export default function BranchModalWrapper() {
  const { selectedBranch, hasSeenModal, setHasSeenModal } = useBranch();
  const [showModal, setShowModal] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !selectedBranch && !hasSeenModal) {
      // Show modal if no branch selected and user hasn't seen it
      setShowModal(true);
    } else if (selectedBranch) {
      // Hide modal if branch is selected
      setShowModal(false);
    }
  }, [isClient, selectedBranch, hasSeenModal]);

  const handleClose = () => {
    setShowModal(false);
    setHasSeenModal(true);
  };

  if (!isClient) return null;

  return <BranchModal isOpen={showModal} onClose={handleClose} />;
}
