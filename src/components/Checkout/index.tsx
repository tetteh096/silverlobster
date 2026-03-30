"use client";
import React, { useState, useEffect, useRef } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Billing from "./Billing";
import { useAppSelector, useAppDispatch } from "@/redux/store";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { removeAllItemsFromCart } from "@/redux/features/cart-slice";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useBranch } from "@/app/context/BranchContext";

interface FormData {
  customerName: string;
  phone: string;
  email: string;
  location: string;
  orderType: 'delivery' | 'pickup' | 'dine-in';
  deliveryNotes: string;
  pickupTime?: string;
  tableNumber?: string;
  eta?: string;
  deliveryFee?: number;
  deliveryDistanceKm?: number;
  // GPS coordinates
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAccuracy?: number;
  gpsTimestamp?: string;
}

const Checkout = () => {
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useAppSelector(selectTotalPrice);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { selectedBranch } = useBranch();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderTotal, setOrderTotal] = useState<number>(0); // Store order total for success modal
  const [voucherDiscount, setVoucherDiscount] = useState<number>(0); // Store applied voucher discount
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoName, setPromoName] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [showPromoCode, setShowPromoCode] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    customerName: '',
    phone: '',
    email: '',
    location: '',
    orderType: 'delivery',
    deliveryNotes: '',
  });
  const paystackPopRef = useRef<any>(null);
  const pendingOrderIdRef = useRef<string | null>(null);
  const recoveryAttemptedRef = useRef(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryNotice, setRecoveryNotice] = useState('');

  // ── Payment-drop recovery ────────────────────────────────────────────────────
  // If the customer paid but the network dropped before onSuccess fired, a
  // 'paymentIntent' blob is still in sessionStorage.  When the page reloads and
  // the branch context is ready, we verify the EXACT reference that was generated
  // for that attempt — no ambiguous searching by email or amount.
  useEffect(() => {
    if (recoveryAttemptedRef.current || !selectedBranch) return;
    recoveryAttemptedRef.current = true;

    const raw = typeof window !== 'undefined' ? sessionStorage.getItem('paymentIntent') : null;
    if (!raw) return;

    let intent: any;
    try { intent = JSON.parse(raw); } catch { return; }

    // Must have our generated reference — without it we can't recover safely
    if (!intent.paystackReference) {
      try { sessionStorage.removeItem('paymentIntent'); } catch {}
      return;
    }

    const age = Date.now() - (intent.initiatedAt || 0);
    if (age > 30 * 60 * 1000) {
      // Intent is older than 30 min — discard it
      try { sessionStorage.removeItem('paymentIntent'); } catch {}
      return;
    }

    (async () => {
      setIsRecovering(true);
      setRecoveryNotice('Checking for an incomplete payment…');
      try {
        // Verify the exact reference — this is unambiguous regardless of how
        // many orders the customer has placed or what amounts they paid
        const verRes = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(intent.paystackReference)}`);
        const verData = await verRes.json();

        if (!verData.success || verData.status !== 'success') {
          // Payment was not completed (still pending or failed) — nothing to recover
          try { sessionStorage.removeItem('paymentIntent'); } catch {}
          setIsRecovering(false);
          setRecoveryNotice('');
          return;
        }

        setRecoveryNotice('Payment found — completing your order…');

        const paymentTypeMap: Record<string, string> = {
          card: 'CARD', mobile_money: 'MOBILE_MONEY',
          bank: 'BANK', bank_transfer: 'BANK', ussd: 'MOBILE_MONEY', qr: 'CARD',
        };
        const paymentType = paymentTypeMap[verData.channel || ''] || 'CARD';

        await fetch('/api/smartsale/submit-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartItems: intent.cartItems,
            formData: intent.formData,
            storeID: intent.storeID,
            binList: intent.binList || [],
            paymentReference: intent.paystackReference,
            pendingOrderId: intent.pendingOrderId || undefined,
            paymentAmount: intent.finalAmount,
            originalAmount: intent.originalAmount,
            voucherDiscount: intent.voucherDiscount,
            promoCode: intent.promoCode,
            promoName: intent.promoName,
            discountPercent: intent.discountPercent,
            paymentType,
          }),
        });

        try { sessionStorage.removeItem('paymentIntent'); } catch {}
        try { sessionStorage.removeItem('pendingOrderId'); } catch {}
        pendingOrderIdRef.current = null;

        setOrderTotal(intent.finalAmount);
        dispatch(removeAllItemsFromCart());
        setIsRecovering(false);
        setRecoveryNotice('');
        setShowSuccess(true);
      } catch (e) {
        console.error('Payment recovery error:', e);
        setIsRecovering(false);
        setRecoveryNotice('');
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBranch]);
  // ────────────────────────────────────────────────────────────────────────────

  // ── Session persistence: restore a pending order from a previous abandoned attempt ──
  // If the customer filled the form and launched Paystack but then cancelled or closed it,
  // their pending order is kept in sessionStorage so the next attempt reuses (patches)
  // the same MongoDB document instead of creating a duplicate.
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('pendingOrderId');
      if (stored) {
        pendingOrderIdRef.current = stored;
      }
    }
  }, []);

  // Initialize Paystack when component mounts
  useEffect(() => {
    if (typeof window !== 'undefined' && window.PaystackPop) {
      paystackPopRef.current = new window.PaystackPop();
    }

    // Clear voucher input field on mount - aggressive clearing
    const clearVoucherField = () => {
      const voucherInput = document.getElementById('checkoutVoucherCode') as HTMLInputElement;
      if (voucherInput) {
        voucherInput.value = '';
        voucherInput.textContent = '';
        voucherInput.setAttribute('value', '');
      }
    };

    clearVoucherField();
    setTimeout(clearVoucherField, 100);
    setTimeout(clearVoucherField, 500);
  }, []);

  const handleValidateVoucher = async (promoCode: string) => {
    if (!promoCode.trim()) {
      setVoucherError('Please enter a promo code');
      return;
    }

    if (!selectedBranch) {
      setVoucherError('Please select a branch first');
      return;
    }

    setVoucherLoading(true);
    setVoucherError('');

    try {
      const payload = {
        promoCode: promoCode,
        saleValue: totalPrice,
        storeID: selectedBranch.id,
        userEmail: 'guest@example.com',
      };

      console.log('Validating promo code:', payload);

      const response = await fetch('/api/smartsale/validate-promo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Promo validation response:', data);

      if (data.success && data.data) {
        // Apply the discount
        setVoucherDiscount(data.data.discount);
        setAppliedPromoCode(promoCode);
        setPromoName(data.data.promoName || '');
        setDiscountPercent(data.data.discountPercent || 0);
        setVoucherError('');

        // Clear input
        const codeInput = document.getElementById('checkoutVoucherCode') as HTMLInputElement;
        if (codeInput) codeInput.value = '';
      } else {
        setVoucherError(data.message || data.error || 'Invalid promo code');
        setVoucherDiscount(0);
        setAppliedPromoCode('');
        setPromoName('');
        setDiscountPercent(0);
      }
    } catch (error: any) {
      console.error('Voucher validation error:', error);
      setVoucherError('Failed to validate promo code. Please try again.');
      setVoucherDiscount(0);
      setAppliedPromoCode('');
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleRemoveVoucher = () => {
    setVoucherDiscount(0);
    setAppliedPromoCode('');
    setPromoName('');
    setDiscountPercent(0);
    setVoucherError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate branch selection
    if (!selectedBranch) {
      setError('Please select a branch before checkout');
      return;
    }

    // Get form data from the form
    const form = e.currentTarget as HTMLFormElement;
    const formDataObj = new FormData(form);

    const billingData: FormData = {
      customerName: formDataObj.get('customerName') as string || '',
      phone: formDataObj.get('phone') as string || '',
      email: formDataObj.get('email') as string || '',
      location: formDataObj.get('location') as string || '',
      orderType: (formDataObj.get('orderType') as 'delivery' | 'pickup' | 'dine-in') || 'delivery',
      deliveryNotes: formDataObj.get('deliveryNotes') as string || '',
      pickupTime: formDataObj.get('pickupTime') as string || undefined,
      tableNumber: formDataObj.get('tableNumber') as string || undefined,
      eta: formDataObj.get('eta') as string || undefined,
      deliveryFee: formDataObj.get('deliveryFee') ? Number(formDataObj.get('deliveryFee')) : undefined,
      deliveryDistanceKm: formDataObj.get('deliveryDistanceKm') ? Number(formDataObj.get('deliveryDistanceKm')) : undefined,
      // GPS coordinates
      gpsLatitude: formDataObj.get('gpsLatitude') ? Number(formDataObj.get('gpsLatitude')) : undefined,
      gpsLongitude: formDataObj.get('gpsLongitude') ? Number(formDataObj.get('gpsLongitude')) : undefined,
      gpsAccuracy: formDataObj.get('gpsAccuracy') ? Number(formDataObj.get('gpsAccuracy')) : undefined,
      gpsTimestamp: formDataObj.get('gpsTimestamp') as string || undefined,
    };

    const df =
      billingData.orderType === 'delivery' &&
      typeof billingData.deliveryFee === 'number' &&
      Number.isFinite(billingData.deliveryFee)
        ? billingData.deliveryFee
        : 0;
    setDeliveryFee(df);

    // Validate required fields
    if (!billingData.customerName || !billingData.phone || !billingData.email) {
      setError('Please fill in all required fields');
      return;
    }

    if (billingData.orderType === 'delivery' && !billingData.location) {
      setError('Please provide your delivery location');
      return;
    }

    // Check inventory availability before proceeding
    try {
      const menuResponse = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
      const menuData = await menuResponse.json();

      if (!menuData?.orderingOpen) {
        setError(menuData?.orderingStatusReason || 'This branch is not accepting online orders right now.');
        return;
      }

      if (billingData.orderType === 'delivery' && !menuData?.deliveryConfig?.enabled) {
        setError('Delivery is currently unavailable for this branch. Please choose pickup or dine-in.');
        return;
      }

      // Validate delivery address based on configuration
      if (billingData.orderType === 'delivery') {
        if (menuData?.deliveryConfig?.locationPickerEnabled) {
          // Location picker enabled - require map selection
          if (
            !Number.isFinite(billingData.deliveryFee) || 
            !Number.isFinite(billingData.deliveryDistanceKm)
          ) {
            setError('Please pick your delivery location from the map to calculate delivery fee.');
            return;
          }
        } else {
          // Location picker disabled - require detailed text address
          if (!billingData.location || billingData.location.trim().length < 15) {
            setError('Please provide a more detailed delivery address with area and landmarks. Example: "House 15B, Abdul Diuof Street, Near Central Mosque, Kumasi"');
            return;
          }
          
          // Check if address has sufficient detail (at least 2 parts indicating area/landmarks)
          const addressParts = billingData.location.split(',').map(part => part.trim()).filter(part => part.length > 0);
          if (addressParts.length < 2) {
            setError('Please provide a more detailed address including your area or nearby landmarks. Just the street name is not enough for accurate delivery.');
            return;
          }
          
          // Set default delivery fee for free delivery
          if (!Number.isFinite(billingData.deliveryFee)) {
            billingData.deliveryFee = menuData?.deliveryConfig?.basePrice || 0;
          }
        }
      }

      if (menuData.success && menuData.menu) {
        // Create a map of available quantities
        const availableItems: Record<string, number> = {};
        menuData.menu.forEach((item: any) => {
          availableItems[item.id.toString()] = item.quantityAvailable || 0;
        });

        // Check each cart item against available inventory
        const unavailableItems: string[] = [];
        cartItems.forEach(cartItem => {
          const itemId = cartItem.id.toString();
          const availableQty = availableItems[itemId];

          if (availableQty === undefined || availableQty < cartItem.quantity) {
            const available = availableQty || 0;
            unavailableItems.push(
              `${cartItem.title} (requested: ${cartItem.quantity}, available: ${available})`
            );
          }
        });

        if (unavailableItems.length > 0) {
          setError(`The following items are no longer available in the requested quantity:\n\n${unavailableItems.join('\n')}\n\nPlease update your cart and try again.`);
          return;
        }
      }
    } catch (err) {
      console.error('Failed to verify inventory:', err);
      setError('Failed to verify item availability. Please try again.');
      return;
    }

    // Don't reset voucherDiscount - it's already in state from validation
    // Keep the existing voucher discount that was set when the promo was validated

    setFormData(billingData);
    setError('');
    setShowConfirmation(true);
  };

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);
    setError('');
    setShowConfirmation(false);

    try {
      console.log('Starting payment with:', {
        totalPrice,
        voucherDiscount,
        deliveryFee: formData.orderType === 'delivery' ? deliveryFee : 0,
        finalAmount:
          Math.max(0, (totalPrice - voucherDiscount) + (formData.orderType === 'delivery' ? deliveryFee : 0)),
        appliedPromoCode,
        promoName,
        discountPercent
      });
      // Check if Paystack is loaded
      if (!paystackPopRef.current) {
        // Wait for Paystack script to load
        let attempts = 0;
        while (!window.PaystackPop && attempts < 10) {
          await new Promise(resolve => setTimeout(resolve, 200));
          attempts++;
        }

        if (!window.PaystackPop) {
          throw new Error('Paystack payment gateway is not loaded. Please refresh the page.');
        }
        paystackPopRef.current = new window.PaystackPop();
      }

      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        throw new Error('Paystack public key is not configured');
      }

      // Calculate final amount after voucher discount + delivery fee (delivery only)
      const baseAmount = totalPrice - voucherDiscount;
      const finalAmount = Math.max(0, baseAmount + (formData.orderType === 'delivery' ? deliveryFee : 0));

      // Create pending order in MongoDB first (so we never miss a record if payment succeeds but submit-order fails).
      // NOTE: do NOT null pendingOrderIdRef here — if the customer already has a pending order from
      // a previous cancelled attempt it will be passed as existingOrderId so the API patches it
      // instead of creating a duplicate row.
      if (selectedBranch) {
        try {
          const binCount = parseInt(selectedBranch.inventory?.binCount || "0");
          const binList =
            selectedBranch.inventory?.binList ||
            Array.from({ length: binCount }, (_, i) => `bin${i}`);
          const pendingRes = await fetch("/api/orders/pending", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cartItems: cartItems.map((item) => ({
                id: item.id,
                title: item.title,
                price: item.price,
                discountedPrice: item.discountedPrice,
                quantity: item.quantity,
                selectedExtras: item.selectedExtras,
              })),
              formData,
              storeID: selectedBranch.id,
              binList,
              paymentAmount: finalAmount,
              originalAmount: totalPrice,
              voucherDiscount,
              promoCode: appliedPromoCode,
              promoName,
              discountPercent,
              // Pass existing pending order ID so the API patches it instead of inserting a new one.
              // This prevents duplicate "Pending payment" rows when a customer re-attempts checkout.
              existingOrderId: pendingOrderIdRef.current || undefined,
            }),
          });
          const pendingData = await pendingRes.json();
          if (pendingData.success && pendingData.orderId) {
            pendingOrderIdRef.current = pendingData.orderId;
            // Persist across page visits within the same browser session
            try { sessionStorage.setItem('pendingOrderId', pendingData.orderId); } catch {}
          }
        } catch (e) {
          console.error("Failed to create pending order:", e);
          throw new Error('Could not register your order. Please check your connection and try again.');
        }
      }

      // Generate a unique reference for this specific payment attempt.
      // Storing it in paymentIntent means recovery can verify the EXACT
      // transaction instead of searching by email+amount (which is ambiguous
      // when the same customer places two orders of the same value).
      const paystackReference = `sl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      // Save a full payment intent to sessionStorage so the recovery hook can
      // complete the order if the network drops after Paystack processes the
      // charge but before onSuccess fires.
      try {
        const _binCount = parseInt(selectedBranch?.inventory?.binCount || '0');
        const _binList = selectedBranch?.inventory?.binList ||
          Array.from({ length: _binCount }, (_, i) => `bin${i}`);
        sessionStorage.setItem('paymentIntent', JSON.stringify({
          initiatedAt: Date.now(),
          paystackReference,
          formData,
          cartItems: cartItems.map(item => ({
            id: item.id, title: item.title, price: item.price,
            discountedPrice: item.discountedPrice, quantity: item.quantity,
            selectedExtras: item.selectedExtras,
          })),
          storeID: selectedBranch?.id,
          binList: _binList,
          finalAmount,
          originalAmount: totalPrice,
          voucherDiscount,
          promoCode: appliedPromoCode,
          promoName,
          discountPercent,
          pendingOrderId: pendingOrderIdRef.current || null,
        }));
      } catch {}

      // Persist paystackReference on the MongoDB pending order so the server-side
      // cron can verify and recover it even when the customer closes the tab.
      // This MUST succeed before we open Paystack — if the reference isn't in
      // MongoDB, the cron can't recover a payment where the tab is closed.
      if (!pendingOrderIdRef.current) {
        throw new Error('Could not prepare your payment session. Please try again.');
      }
      if (pendingOrderIdRef.current) {
        try {
          const patchRes = await fetch(`/api/orders/pending/${pendingOrderIdRef.current}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paystackReference }),
          });
          if (!patchRes.ok) {
            throw new Error(`Reference patch failed: ${patchRes.status}`);
          }
        } catch (patchErr) {
          console.error('Failed to store payment reference, aborting payment:', patchErr);
          throw new Error('Could not prepare your payment session. Please try again.');
        }
      }

      // Use Paystack InlineJS newTransaction for inline payment
      // This opens a popup modal without leaving the page
      paystackPopRef.current.newTransaction({
        key: publicKey,
        email: formData.email,
        amount: Math.round(finalAmount * 100), // Convert to pesewas
        currency: 'GHS',
        reference: paystackReference, // Our reference — ties the intent to this exact charge
        channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
        // Include pendingOrderId in metadata so the webhook can rescue pending_payment orders
        metadata: {
          customerName: formData.customerName,
          phone: formData.phone,
          email: formData.email,
          location: formData.location,
          orderType: formData.orderType,
          deliveryNotes: formData.deliveryNotes,
          items: JSON.stringify(cartItems),
          total: totalPrice.toString(),
          voucherDiscount: voucherDiscount.toString(),
          finalAmount: finalAmount.toString(),
          pendingOrderId: pendingOrderIdRef.current || null,
        },
        onSuccess: async (transaction: any) => {
          try {
            // Verify payment on backend
            const verifyResponse = await fetch(`/api/paystack/verify?reference=${transaction.reference}`);
            const verifyData = await verifyResponse.json();

            if (verifyData.success && verifyData.status === 'success') {
              // Payment successful - now submit order to SmartSale
              if (!selectedBranch) {
                throw new Error('No branch selected. Please select a branch first.');
              }

              // Determine payment type from Paystack response
              const paymentChannel = verifyData.metadata?.channel || 'card';
              const paymentTypeMap: Record<string, string> = {
                'card': 'CARD',
                'mobile_money': 'MOBILE_MONEY',
                'bank': 'BANK',
                'bank_transfer': 'BANK',
                'ussd': 'MOBILE_MONEY',
                'qr': 'CARD',
              };
              const paymentType = paymentTypeMap[paymentChannel] || 'CARD';

              // Get bin list from selected branch
              const binCount = parseInt(selectedBranch.inventory?.binCount || '0');
              const binList = selectedBranch.inventory?.binList ||
                Array.from({ length: binCount }, (_, i) => `bin${i}`);

              // Submit order to SmartSale
              const orderResponse = await fetch('/api/smartsale/submit-order', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  cartItems: cartItems.map(item => ({
                    id: item.id,
                    title: item.title,
                    price: item.price,
                    discountedPrice: item.discountedPrice,
                    quantity: item.quantity,
                    selectedExtras: item.selectedExtras,
                  })),
                  formData: formData,
                  storeID: selectedBranch.id,
                  binList: binList,
                  paymentReference: transaction.reference,
                  pendingOrderId: pendingOrderIdRef.current || undefined,
                  paymentAmount: finalAmount,
                  originalAmount: totalPrice,
                  voucherDiscount: voucherDiscount,
                  promoCode: appliedPromoCode,
                  promoName: promoName,
                  discountPercent: discountPercent,
                  paymentType: paymentType,
                }),
              });

              const orderData = await orderResponse.json();

              if (!orderData.success) {
                console.error('SmartSale order submission error:', orderData);
                // SmartSale posting failed - this is a serious issue
                throw new Error(orderData.error || 'Failed to submit order to restaurant. Please contact support with your payment reference: ' + transaction.reference);
              }

              // Both payment AND order submission successful
              // Clear stored session data – no longer needed
              try { sessionStorage.removeItem('pendingOrderId'); } catch {}
              try { sessionStorage.removeItem('paymentIntent'); } catch {}
              pendingOrderIdRef.current = null;
              // Store order total before clearing cart
              setOrderTotal(finalAmount);
              dispatch(removeAllItemsFromCart());
              setIsSubmitting(false);
              setShowSuccess(true);
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (err: any) {
            setIsSubmitting(false);
            setError(err.message || 'Payment verification failed');
          }
        },
        onLoad: (response: any) => {
          console.log('Payment form loaded:', response);
        },
        onCancel: () => {
          setIsSubmitting(false);
          setError('Payment was cancelled');
        },
        onError: (error: any) => {
          setIsSubmitting(false);
          setError(error.message || 'An error occurred during payment');
        },
      });

    } catch (err: any) {
      console.error('Payment error:', err);
      setIsSubmitting(false);
      setError(err.message || 'Failed to process payment. Please try again.');
    }
  };

  const handleCancelOrder = () => {
    setShowConfirmation(false);
  };

  // Prevent body scroll when modals are open
  React.useEffect(() => {
    if (showConfirmation || showSuccess || isSubmitting || isRecovering) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showConfirmation, showSuccess, isSubmitting, isRecovering]);

  // Don't show empty cart message if success modal should be displayed
  if (cartItems.length === 0 && !showSuccess) {
    return (
      <>
        <Breadcrumb title={"Checkout"} pages={["checkout"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center py-20">
              <h2 className="text-2xl font-semibold text-dark mb-4">Your cart is empty</h2>
              <p className="text-dark-4 mb-6">Please add items to your cart before checkout</p>
              <a
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2 font-semibold text-black py-3 px-6 rounded-lg ease-out duration-200 hover:shadow-lg"
                style={{ backgroundColor: 'var(--gold-crayola)' }}
              >
                Browse Menu
              </a>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Hero Section with Image */}
      <div className="relative w-full h-[200px] sm:h-[300px] md:h-[400px] lg:h-[450px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Checkout"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex items-center justify-end pt-20 sm:pt-24">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 text-right">
            <h1 className="font-bold text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4 sm:mb-5 drop-shadow-2xl" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
              Checkout
            </h1>
            <p className="text-white text-lg sm:text-xl md:text-2xl mb-5 sm:mb-6 drop-shadow-lg max-w-2xl ml-auto font-light">
              Complete your order and we'll prepare it for you
            </p>

            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-2 text-sm sm:text-base">
              <Link
                href="/"
                className="text-white/90 hover:text-gold-crayola transition-colors duration-200"
                style={{ color: 'var(--white)' }}
              >
                Home
              </Link>
              <span className="text-white/70">/</span>
              <span className="font-medium" style={{ color: 'var(--gold-crayola)' }}>Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[300] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 transform transition-all animate-scaleIn border border-gray-100">
            <div className="text-center mb-6">
              <div className="w-20 h-20 mx-auto mb-4 bg-yellow-50 rounded-full flex items-center justify-center ring-4 ring-yellow-100">
                <svg
                  className="w-10 h-10 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-dark mb-3" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                Confirm Your Order
              </h3>
              <p className="text-base text-dark-4 mb-5">
                Are you sure you want to place this order?
              </p>
              <div className="bg-gradient-to-r rounded-xl p-5 mb-5 text-left border-2" style={{
                background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
                borderColor: 'var(--gold-crayola)'
              }}>
                {voucherDiscount > 0 && (
                  <>
                    <p className="text-sm text-dark-4 mb-1 font-medium">Subtotal:</p>
                    <p className="text-lg font-semibold text-dark-4 mb-3">
                      GHC {totalPrice.toFixed(2)}
                    </p>
                    <p className="text-sm text-green-600 mb-1 font-medium">Discount:</p>
                    <p className="text-lg font-semibold text-green-600 mb-3">
                      - GHC {voucherDiscount.toFixed(2)}
                    </p>
                  </>
                )}
                {formData.orderType === 'delivery' && deliveryFee > 0 && (
                  <>
                    <p className="text-sm text-dark-4 mb-1 font-medium">Delivery fee:</p>
                    <p className="text-lg font-semibold text-dark-4 mb-3">
                      GHC {deliveryFee.toFixed(2)}
                    </p>
                  </>
                )}
                <p className="text-sm text-dark-4 mb-2 font-medium">Order Total:</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--gold-crayola)' }}>
                  GHC {Math.max(0, (totalPrice - voucherDiscount) + (formData.orderType === 'delivery' ? deliveryFee : 0)).toFixed(2)}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleCancelOrder}
                className="flex-1 py-3.5 px-4 rounded-xl border-2 border-gray-300 text-dark font-semibold hover:bg-gray-50 transition-all duration-200 hover:shadow-md"
                style={{ minHeight: '44px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmOrder}
                className="flex-1 py-3.5 px-4 rounded-xl font-semibold text-black hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
                style={{
                  backgroundColor: 'var(--gold-crayola)',
                  minHeight: '44px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Message Modal */}
      {showSuccess && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 z-[300] flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={(e) => {
            // Prevent closing modal by clicking outside - user must click "Okay"
            e.stopPropagation();
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 transform transition-all text-center animate-scaleIn border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-green-50 rounded-full flex items-center justify-center ring-4 ring-green-100">
              <svg
                className="w-14 h-14 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-dark mb-3" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
              Order Placed Successfully! 🎉
            </h3>
            <p className="text-base sm:text-lg text-dark-4 mb-2 font-medium">
              Thank you for your order
            </p>
            <p className="text-sm text-dark-4 mb-6">
              Your order has been placed successfully. We will contact you when your order is ready.
            </p>
            <div className="bg-gradient-to-r rounded-xl p-5 mb-6 border-2" style={{
              background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
              borderColor: 'var(--gold-crayola)'
            }}>
              <p className="text-sm text-dark-4 mb-2 font-medium">Order Total:</p>
              <p className="text-3xl font-bold" style={{ color: 'var(--gold-crayola)' }}>
                GHC {orderTotal.toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => {
                setShowSuccess(false);
                router.push('/');
              }}
              className="w-full py-3.5 px-6 rounded-xl font-semibold text-black hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
              style={{
                backgroundColor: 'var(--gold-crayola)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
              }}
            >
              Okay
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[250] flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <div className="w-16 h-16 border-4 border-gold-crayola border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{
              borderColor: 'var(--gold-crayola)',
              borderTopColor: 'transparent'
            }}></div>
            <p className="text-dark font-semibold text-lg">Processing your order...</p>
          </div>
        </div>
      )}

      {/* Payment Recovery Overlay – shown when a dropped-network payment is being re-completed */}
      {isRecovering && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[260] flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm mx-4">
            <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{
              borderColor: 'var(--gold-crayola)',
              borderTopColor: 'transparent'
            }}></div>
            <p className="text-dark font-semibold text-lg mb-2">Resuming your order</p>
            <p className="text-dark-4 text-sm">{recoveryNotice || 'Please wait…'}</p>
          </div>
        </div>
      )}

      <section className="overflow-hidden py-8 sm:py-12 lg:py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-3 sm:px-4 md:px-8 xl:px-0">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          )}
          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="flex flex-col lg:flex-row gap-5 sm:gap-7.5 xl:gap-11">
              {/* <!-- checkout left --> */}
              {/* <!-- checkout left --> */}
              <div className="lg:max-w-[455px] w-full">
                {/* <!-- order list box --> */}
                <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 sticky top-4">
                  <div className="border-b border-gray-200 py-5 sm:py-6 px-4 sm:px-8.5 bg-gradient-to-r" style={{
                    background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
                  }}>
                    <h3 className="font-bold text-lg sm:text-xl text-dark" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                      Your Order
                    </h3>
                  </div>

                  <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
                    {/* <!-- title --> */}
                    <div className="flex items-center justify-between py-4 border-b border-gray-200 bg-gray-50 px-4 sm:px-8.5">
                      <div>
                        <h4 className="font-semibold text-dark">Product</h4>
                      </div>
                      <div>
                        <h4 className="font-semibold text-dark text-right">
                          Subtotal
                        </h4>
                      </div>
                    </div>

                    {/* <!-- product items from cart --> */}
                    <div className="max-h-[300px] overflow-y-auto">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-4 border-b border-gray-100 px-4 sm:px-8.5">
                          <div className="flex-1 pr-6">
                            <p className="text-dark font-medium">{item.title}</p>
                            <p className="text-sm text-dark-4">Qty: {item.quantity}</p>
                          </div>
                          <div className="flex-shrink-0 pl-4">
                            <p className="text-dark text-right font-semibold">
                              GHC {(item.discountedPrice * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Voucher Section */}
                    <div className="bg-gradient-to-r from-gold-crayola/10 to-gold-crayola/5 border-2 border-gold-crayola/30 rounded-2xl p-4 mt-4">
                      <label className="block mb-2 font-semibold text-dark text-xs sm:text-sm">
                        Have a Voucher Code?
                      </label>

                      {voucherDiscount > 0 ? (
                        <div className="bg-green-100 border-2 border-green-500 rounded-lg p-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-1">
                            <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-green-800 text-xs">Applied!</p>
                              <p className="text-xs text-green-700 truncate">{appliedPromoCode} - Save GHS {voucherDiscount.toFixed(2)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveVoucher}
                            className="text-red-600 hover:text-red-800 font-bold text-xs ml-2 flex-shrink-0"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex gap-1.5">
                            <div className="flex-1 relative">
                              <input
                                type={showPromoCode ? "text" : "password"}
                                placeholder="Enter code"
                                id="checkoutVoucherCode"
                                defaultValue=""
                                value={undefined}
                                autoComplete="off"
                                data-lpignore="true"
                                data-form-type="other"
                                disabled={voucherLoading}
                                className="w-full rounded-lg border-2 border-gray-300 bg-white placeholder:text-dark-5 py-2 px-3 pr-10 outline-none duration-200 focus:border-gold-crayola text-xs sm:text-sm disabled:opacity-50"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPromoCode(!showPromoCode)}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                              >
                                {showPromoCode ? (
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-14-14zM19.542 10.903C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-1.469.147l2.414 2.414A4 4 0 0015.586 14l2.414 2.414c.238-.155.476-.318.707-.486.52-.372.996-.797 1.425-1.268zM3 10a4 4 0 007.586 2.414l-7-7A3.986 3.986 0 003 10z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const codeInput = document.getElementById('checkoutVoucherCode') as HTMLInputElement;
                                if (codeInput?.value) {
                                  handleValidateVoucher(codeInput.value.toUpperCase());
                                }
                              }}
                              disabled={voucherLoading}
                              style={{ backgroundColor: voucherLoading ? '#ccc' : 'var(--gold-crayola)' }}
                              className="px-3 py-2 rounded-lg font-semibold text-dark hover:shadow-lg transition-all duration-200 text-xs flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {voucherLoading ? '...' : 'Apply'}
                            </button>
                          </div>
                          {voucherError && (
                            <p className="text-red-600 text-xs mt-2">{voucherError}</p>
                          )}
                        </>
                      )}
                    </div>

                    {/* <!-- total --> */}
                    <div className="pt-6 pb-4 border-t-2 border-gray-300 mt-4 bg-gray-50 -mx-4 sm:-mx-8.5 px-4 sm:px-8.5 rounded-b-xl">
                      {voucherDiscount > 0 && (
                        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-300">
                          <div>
                            <p className="font-semibold text-dark">Subtotal</p>
                          </div>
                          <div>
                            <p className="font-semibold text-right text-dark">
                              GHC {totalPrice.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      )}

                      {voucherDiscount > 0 && (
                        <div className="flex items-center justify-between mb-3 pb-3 border-b border-green-300 bg-green-50 -mx-4 sm:-mx-8.5 px-4 sm:px-8.5 py-3">
                          <div>
                            <p className="font-semibold text-green-700">Voucher Discount</p>
                          </div>
                          <div>
                            <p className="font-bold text-right text-green-700">
                              - GHC {voucherDiscount.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-xl sm:text-2xl text-dark">Total</p>
                        </div>
                        <div>
                          <p className="font-bold text-2xl sm:text-3xl text-right" style={{ color: 'var(--gold-crayola)' }}>
                            GHC {(totalPrice - voucherDiscount).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* <!-- checkout right --> */}
              <div className="lg:max-w-[670px] w-full">
                {/* <!-- billing details --> */}
                <Billing onVoucherApplied={setVoucherDiscount} />

                {/* <!-- payment info --> */}
                <div className="bg-white shadow-xl rounded-2xl p-5 sm:p-6 mt-5 sm:mt-7.5 border border-gray-100">
                  <div className="flex items-start gap-3 p-4 rounded-lg" style={{ backgroundColor: 'var(--eerie-black-1)' }}>
                    <svg
                      className="w-6 h-6 flex-shrink-0 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: 'var(--gold-crayola)' }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <div>
                      <p className="font-semibold text-dark mb-1">Secure Payment</p>
                      <p className="text-sm text-dark-4">
                        Payment is processed securely. We accept cards, mobile money, bank transfers, and other payment methods.
                      </p>
                    </div>
                  </div>
                </div>

                {/* <!-- checkout button --> */}
                <button
                  type="submit"
                  disabled={isSubmitting || showConfirmation || showSuccess}
                  className="w-full flex justify-center items-center gap-2 font-semibold text-black py-4 px-6 rounded-xl ease-out duration-200 hover:shadow-xl transform hover:-translate-y-1 transition-all mt-7.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  style={{
                    backgroundColor: 'var(--gold-crayola)',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Confirm and Pay
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default Checkout;

