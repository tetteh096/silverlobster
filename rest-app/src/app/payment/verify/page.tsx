'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function PaymentVerifyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const reference = searchParams.get('reference');

    if (!reference) {
      setStatus('error');
      setMessage('Payment reference not found');
      return;
    }

    // Verify payment
    const verifyPayment = async () => {
      try {
        const response = await fetch(`/api/verify-payment?reference=${reference}`);
        const data = await response.json();

        if (data.success && data.data.status === 'success') {
          setStatus('success');
          setMessage('Payment successful! Your order has been confirmed.');
        } else {
          setStatus('error');
          setMessage('Payment verification failed. Please contact support.');
        }
      } catch (error) {
        setStatus('error');
        setMessage('An error occurred while verifying your payment.');
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-eerie-black-1 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="relative w-40 h-12 mx-auto mb-8">
          <Image src="/images/logo.svg" alt="Cravings Ghana" fill className="object-contain" />
        </div>

        {status === 'loading' && (
          <>
            <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h1 className="font-forum text-2xl text-white mb-2">Verifying Payment...</h1>
            <p className="text-quick-silver">Please wait while we confirm your payment</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-forum text-3xl text-white mb-4">Payment Successful!</h1>
            <p className="text-quick-silver mb-2">{message}</p>
            <p className="text-gold mb-8">
              The restaurant owner has been notified via WhatsApp and will prepare your order shortly.
            </p>
            <Link
              href="/"
              className="inline-block bg-gold text-smoky-black-1 px-8 py-3 rounded-sm hover:bg-gold/90 transition-all font-medium"
            >
              Back to Home
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="font-forum text-3xl text-white mb-4">Payment Failed</h1>
            <p className="text-quick-silver mb-8">{message}</p>
            <div className="space-y-3">
              <Link
                href="/checkout"
                className="block bg-gold text-smoky-black-1 px-8 py-3 rounded-sm hover:bg-gold/90 transition-all font-medium"
              >
                Try Again
              </Link>
              <Link
                href="/"
                className="block text-quick-silver hover:text-white transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

