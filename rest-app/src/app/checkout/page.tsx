'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useBranch } from '@/context/BranchContext';
import { getCurrency } from '@/data/menu';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, getCartTotal, clearCart } = useCart();
  const { selectedBranch } = useBranch();
  const currency = getCurrency();
  const total = getCartTotal();

  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    location: '',
    deliveryNotes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'momo'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.customerName || !formData.phone || !formData.location) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty');
      setIsSubmitting(false);
      return;
    }

    try {
      // Validate branch selection
      if (!selectedBranch || cart.length === 0 || !cart[0].branchID) {
        setError('Invalid branch selection. Please go back and select a branch.');
        setIsSubmitting(false);
        return;
      }

      // Prepare order data
      const orderData = {
        branchID: selectedBranch.id,
        branchName: selectedBranch.name,
        items: cart,
        customerName: formData.customerName,
        phone: formData.phone,
        location: formData.location,
        deliveryNotes: formData.deliveryNotes,
        total: total,
        paymentMethod: paymentMethod,
      };

      // Send WhatsApp notification first
      const whatsappResponse = await fetch('/api/send-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!whatsappResponse.ok) {
        throw new Error('Failed to send order notification');
      }

      // Initialize Paystack payment
      const paystackResponse = await fetch('/api/initialize-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.phone + '@cravingsghana.com', // Using phone as email for now
          amount: total * 100, // Paystack expects amount in pesewas (cents)
          metadata: orderData,
          channels: paymentMethod === 'momo' ? ['mobile_money'] : ['card'],
        }),
      });

      if (!paystackResponse.ok) {
        throw new Error('Failed to initialize payment');
      }

      const { authorization_url, reference } = await paystackResponse.json();

      // Clear cart and redirect to Paystack
      clearCart();
      window.location.href = authorization_url;

    } catch (err) {
      console.error('Checkout error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-eerie-black-1 flex items-center justify-center px-4">
        <div className="text-center">
          <svg className="w-20 h-20 text-quick-silver mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h1 className="font-forum text-3xl text-white mb-4">Your cart is empty</h1>
          <p className="text-quick-silver mb-6">Add some delicious items to get started!</p>
          <Link
            href="/"
            className="inline-block bg-gold text-smoky-black-1 px-8 py-3 rounded-sm hover:bg-gold/90 transition-all font-medium"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-eerie-black-1">
      {/* Header */}
      <header className="bg-eerie-black-2 py-6 border-b border-white/10">
        <div className="container mx-auto px-4">
          <Link href="/" className="relative w-40 h-12 block">
            <Image src="/images/logo.svg" alt="Cravings Ghana" fill className="object-contain" />
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <h1 className="font-forum text-4xl text-white mb-8 text-center">Checkout</h1>

        {selectedBranch && (
          <div className="max-w-6xl mx-auto mb-6">
            <div className="bg-eerie-black-2 rounded-lg p-4 text-center">
              <p className="text-quick-silver">Ordering from:</p>
              <p className="text-gold text-lg font-medium">{selectedBranch.name}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Order Form */}
          <div className="bg-eerie-black-2 rounded-lg p-6 md:p-8">
            <h2 className="font-forum text-2xl text-white mb-6">Delivery Details</h2>

            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="customerName" className="block text-white mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  className="w-full bg-eerie-black-3 text-white px-4 py-3 rounded border border-white/10 focus:border-gold outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-white mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+233 123 456 789"
                  className="w-full bg-eerie-black-3 text-white px-4 py-3 rounded border border-white/10 focus:border-gold outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-white mb-2">
                  Delivery Location *
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Enter your address"
                  className="w-full bg-eerie-black-3 text-white px-4 py-3 rounded border border-white/10 focus:border-gold outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="deliveryNotes" className="block text-white mb-2">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  id="deliveryNotes"
                  name="deliveryNotes"
                  value={formData.deliveryNotes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Any special instructions?"
                  className="w-full bg-eerie-black-3 text-white px-4 py-3 rounded border border-white/10 focus:border-gold outline-none transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-white mb-3">Payment Method</label>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="w-5 h-5"
                    />
                    <span className="text-white">Card Payment (Visa, Mastercard)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="momo"
                      checked={paymentMethod === 'momo'}
                      onChange={() => setPaymentMethod('momo')}
                      className="w-5 h-5"
                    />
                    <span className="text-white">Mobile Money (MTN, Vodafone, AirtelTigo)</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gold text-smoky-black-1 py-4 rounded-sm hover:bg-gold/90 transition-all font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Processing...' : `Pay ${currency}${total.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-eerie-black-2 rounded-lg p-6 md:p-8 h-fit">
            <h2 className="font-forum text-2xl text-white mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative w-16 h-16 flex-shrink-0 rounded overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-medium">{item.name}</h3>
                    <p className="text-quick-silver text-sm">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-gold font-medium">
                    {currency}{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between text-lg">
                <span className="text-white">Subtotal:</span>
                <span className="text-white">{currency}{total.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-lg mt-2">
                <span className="text-white">Delivery:</span>
                <span className="text-gold">Free</span>
              </div>
              <div className="flex items-center justify-between text-2xl font-forum mt-4 pt-4 border-t border-white/10">
                <span className="text-white">Total:</span>
                <span className="text-gold">{currency}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

