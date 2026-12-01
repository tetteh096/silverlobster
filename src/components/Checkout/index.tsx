"use client";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Billing from "./Billing";
import CustomerLookupModal from "./CustomerLookupModal";
import type { CustomerProfile } from "@/types/customer";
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
  const [showCustomerLookup, setShowCustomerLookup] = useState(false);
  const [customerPrefill, setCustomerPrefill] = useState<CustomerProfile | null>(null);
  const [customerPrefillKey, setCustomerPrefillKey] = useState(0);
  const [highlightBilling, setHighlightBilling] = useState(false);
  const cartFingerprint = useMemo(
    () =>
      cartItems
        .map((i) => `${i.id}:${i.quantity}`)
        .sort()
        .join("|"),
    [cartItems]
  );
  /** Lookup shown once per cart contents; new cart = new customer on self-service devices. */
  const lookupHandledForCartRef = useRef<string | null>(null);

  const markLookupHandledForCurrentCart = useCallback(() => {
    lookupHandledForCartRef.current = cartFingerprint;
  }, [cartFingerprint]);

  const focusCheckoutDetailsForm = useCallback((emphasize = false) => {
    if (emphasize) setHighlightBilling(true);
    window.setTimeout(() => {
      document.getElementById("checkout-billing-section")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 150);
    if (emphasize) {
      window.setTimeout(() => setHighlightBilling(false), 5000);
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.removeItem("checkoutCustomerLookupDone");
    } catch {
      /* legacy key — per-cart lookup now */
    }
  }, []);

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

  useEffect(() => {
    if (cartItems.length === 0 || showSuccess) {
      if (cartItems.length === 0) {
        lookupHandledForCartRef.current = null;
        setCustomerPrefill(null);
        setShowCustomerLookup(false);
      }
      return;
    }
    if (lookupHandledForCartRef.current === cartFingerprint) return;
    setShowCustomerLookup(true);
  }, [cartItems.length, cartFingerprint, showSuccess]);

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
      // fresh=1 skips the CDN cache so stock and opening hours are checked live before payment
      const menuResponse = await fetch(`/api/menu?storeID=${selectedBranch.id}&fresh=1`, { cache: 'no-store' });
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

        // Check cart against available inventory. The same item can appear on several cart
        // lines (different extras), so compare the total requested per item.
        const requested = new Map<string, { title: string; quantity: number }>();
        cartItems.forEach(cartItem => {
          const itemId = cartItem.id.toString();
          const entry = requested.get(itemId);
          if (entry) entry.quantity += cartItem.quantity;
          else requested.set(itemId, { title: cartItem.title, quantity: cartItem.quantity });
        });

        const unavailableItems: string[] = [];
        requested.forEach(({ title, quantity }, itemId) => {
          const availableQty = availableItems[itemId];

          if (availableQty === undefined || availableQty < quantity) {
            const available = availableQty || 0;
            unavailableItems.push(
              `${title} (requested: ${quantity}, available: ${available})`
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
    if (showConfirmation || showSuccess || isSubmitting || isRecovering || showCustomerLookup) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showConfirmation, showSuccess, isSubmitting, isRecovering, showCustomerLookup]);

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

      <CustomerLookupModal
        open={showCustomerLookup}
        onClose={() => {
          markLookupHandledForCurrentCart();
          setShowCustomerLookup(false);
        }}
        onFound={(profile) => {
          markLookupHandledForCurrentCart();
          setCustomerPrefill(profile);
          setCustomerPrefillKey((k) => k + 1);
        }}
        onManualContinue={(query, matchedProfile, options) => {
          markLookupHandledForCurrentCart();
          const trimmed = query.trim();
          const partial: CustomerProfile = {
            customerName: "",
            phone: "",
            email: "",
            source: "customers",
          };
          if (matchedProfile) {
            if (matchedProfile.phone?.trim()) partial.phone = matchedProfile.phone.trim();
            if (matchedProfile.email?.trim()) partial.email = matchedProfile.email.trim();
          } else if (trimmed) {
            if (trimmed.includes("@")) partial.email = trimmed;
            else partial.phone = trimmed;
          }
          if (partial.phone || partial.email) {
            setCustomerPrefill(partial);
            setCustomerPrefillKey((k) => k + 1);
          }
          focusCheckoutDetailsForm(Boolean(options?.notFound));
        }}
      />

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/40 z-[300] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-white rounded-[40px] shadow-[0_30px_70px_rgba(0,0,0,0.4)] max-w-xl w-full overflow-hidden transform transition-all animate-scaleIn border border-white/20">
            <div className="bg-[#16a34a] py-10 text-center px-10">
              <div className="w-24 h-24 mx-auto mb-5 bg-white/10 rounded-3xl flex items-center justify-center shadow-inner">
                <svg
                  className="w-12 h-12 text-[#D4AF37]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-black text-white tracking-tight uppercase">
                Final Check
              </h3>
              <p className="text-white/60 text-sm font-bold uppercase tracking-widest mt-2">
                Ready to place your order?
              </p>
            </div>

            <div className="p-8 sm:p-10">
              {/* Order Items */}
              <div className="mb-6">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your Items</span>
                <div className="mt-3 space-y-2">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                      <div>
                        <span className="text-sm font-black text-[#16a34a] block leading-tight">{item.title}</span>
                        {item.quantity > 1 && (
                          <span className="text-[10px] text-gray-400 font-bold">× {item.quantity}</span>
                        )}
                      </div>
                      <span className="text-sm font-black text-[#16a34a]">GHC {(item.discountedPrice * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-[#F9FAFB] rounded-3xl p-6 mb-8 border border-[#F3F4F6] space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Food Subtotal</span>
                  <span className="text-sm font-black text-[#16a34a]">GHC {totalPrice.toFixed(2)}</span>
                </div>
                {formData.orderType === 'delivery' && (
                  <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Delivery Fee</span>
                    <span className="text-sm font-black text-[#16a34a]">{deliveryFee > 0 ? `GHC ${deliveryFee.toFixed(2)}` : 'Free'}</span>
                  </div>
                )}
                {voucherDiscount > 0 && (
                  <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Discount</span>
                    <span className="text-sm font-black text-green-600">− GHC {voucherDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm font-black text-[#16a34a] uppercase tracking-widest">Total</span>
                  <span className="text-4xl font-black text-[#D4AF37]">
                    GHC {Math.max(0, (totalPrice - voucherDiscount) + (formData.orderType === 'delivery' ? deliveryFee : 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleConfirmOrder}
                  className="w-full py-6 px-6 rounded-2xl font-black text-white hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 uppercase tracking-[0.2em] text-base"
                  style={{ backgroundColor: '#D4AF37' }}
                >
                  Yes, Place Order
                </button>
                <button
                  onClick={handleCancelOrder}
                  className="w-full py-5 px-6 rounded-2xl font-black text-[#16a34a] bg-[#F3F4F6] hover:bg-gray-200 transition-all duration-300 uppercase tracking-[0.2em] text-xs"
                >
                  Not Yet, Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Message Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 z-[400] flex items-center justify-center p-4 backdrop-blur-xl">
          <div className="bg-white rounded-[50px] shadow-[0_50px_100px_rgba(0,0,0,0.5)] max-w-lg w-full p-10 sm:p-14 text-center transform transition-all animate-scaleIn border border-white/20">
            <div className="relative w-32 h-32 mx-auto mb-10">
              <div className="absolute inset-0 bg-[#D4AF37]/20 rounded-full animate-ping"></div>
              <div className="relative flex items-center justify-center w-32 h-32 bg-[#D4AF37] rounded-full shadow-[0_0_30px_rgba(212,175,55,0.5)]">
                <svg
                  className="w-16 h-16 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            <h3 className="text-4xl font-black text-[#16a34a] mb-4 tracking-tighter uppercase italic">
              Success! 🎉
            </h3>
            <p className="text-[#16a34a]/60 text-lg font-bold mb-10 uppercase tracking-widest leading-tight">
              We've received your order. <br/> Sit back and relax!
            </p>

            <div className="bg-[#F9FAFB] rounded-[32px] p-8 mb-10 border-2 border-dashed border-[#E5E7EB]">
              <span className="text-[11px] font-black text-gray-500 uppercase tracking-widest block mb-2">Total Amount Paid</span>
              <p className="text-5xl font-black text-[#16a34a]">GHC {orderTotal.toFixed(2)}</p>
            </div>

            <button
              onClick={() => {
                setShowSuccess(false);
                window.location.href = '/';
              }}
              className="w-full py-6 px-10 rounded-full font-black text-white hover:shadow-[0_20px_50px_rgba(22,163,74,0.3)] transform hover:-translate-y-1 transition-all duration-500 uppercase tracking-[0.3em] text-base"
              style={{ backgroundColor: '#16a34a' }}
            >
              Order more
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/40 z-[250] flex items-center justify-center backdrop-blur-md">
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
        <div className="fixed inset-0 bg-black/40 z-[260] flex items-center justify-center backdrop-blur-md">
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
              {/* <!-- checkout left --> */}
              <div className="lg:max-w-[455px] w-full">
                {/* <!-- order list box --> */}
                <div 
                  className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[32px] overflow-hidden border transition-all duration-300 sticky top-28"
                  style={{ borderColor: "#F3F4F6" }}
                >
                  <div className="py-6 sm:py-8 px-6 sm:px-8 bg-gradient-to-br from-[#16a34a] to-[#15803d]">
                    <h3 className="font-black text-2xl text-white tracking-tight">
                      Your Order
                    </h3>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-1">
                      Summary
                    </p>
                  </div>

                  <div className="p-6 sm:p-8">
                    {/* <!-- product items from cart --> */}
                    <div className="flex flex-col gap-5 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between group">
                          <div className="flex-1 pr-4">
                            <p className="text-[#16a34a] font-extrabold text-base transition-colors group-hover:text-[#D4AF37]">{item.title}</p>
                            <p className="text-xs font-bold uppercase tracking-tighter" style={{ color: "#9CA3AF" }}>
                              Quantity: {item.quantity}
                            </p>
                          </div>
                          <div className="flex-shrink-0">
                            <p className="text-[#16a34a] text-right font-black text-lg">
                              GHC {(item.discountedPrice * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Voucher Section */}
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-3xl p-5 mt-8 transition-all hover:bg-white hover:shadow-md">
                      <label className="block mb-3 font-black text-[#16a34a] text-xs uppercase tracking-widest">
                        Promo Code
                      </label>

                      {voucherDiscount > 0 ? (
                        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <div>
                                <p className="font-black text-[#065F46] text-sm uppercase">{appliedPromoCode}</p>
                                <p className="text-xs text-green-700 font-bold">Save GHS {voucherDiscount.toFixed(2)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveVoucher}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <div className="flex-1 relative">
                            <input
                              type={showPromoCode ? "text" : "password"}
                              placeholder="Enter code"
                              id="checkoutVoucherCode"
                              autoComplete="off"
                              disabled={voucherLoading}
                              className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-white placeholder:text-gray-400 py-3 px-5 pr-12 outline-none transition-all duration-300 focus:border-[#D4AF37] focus:shadow-sm font-bold text-sm disabled:opacity-50"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPromoCode(!showPromoCode)}
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#16a34a]"
                            >
                              {showPromoCode ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>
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
                            className="bg-[#16a34a] px-5 py-3 rounded-2xl font-black text-white hover:bg-[#D4AF37] hover:shadow-lg transition-all duration-300 text-xs flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest"
                          >
                            {voucherLoading ? 'Wait' : 'Apply'}
                          </button>
                        </div>
                      )}
                      {voucherError && (
                        <p className="text-red-500 font-bold text-[10px] mt-3 uppercase tracking-wider">{voucherError}</p>
                      )}
                    </div>

                    {/* <!-- total --> */}
                    <div 
                      className="rounded-[32px] p-7 mt-8 transition-transform duration-500 hover:scale-[1.02]"
                      style={{ background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)" }}
                    >
                      <div className="flex flex-col gap-4">
                        {voucherDiscount > 0 && (
                          <>
                            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                              <span className="text-xs font-bold uppercase tracking-widest text-white/60">Subtotal</span>
                              <span className="text-lg font-black text-white">GHC {totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                              <span className="text-xs font-bold uppercase tracking-widest text-green-400">Discount</span>
                              <span className="text-lg font-black text-green-400">- GHC {voucherDiscount.toFixed(2)}</span>
                            </div>
                          </>
                        )}

                        <div className="flex items-center justify-between pt-2">
                          <span className="text-sm font-black uppercase tracking-[0.2em] text-white">Total</span>
                          <span className="text-4xl font-black text-white">
                            GHC {(totalPrice - voucherDiscount).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                </div>
              </div>
            </div>

              {/* <!-- checkout right --> */}
              <div className="lg:max-w-[670px] w-full">
                {/* <!-- billing details --> */}
                <Billing
                  key={cartFingerprint || "empty"}
                  onVoucherApplied={setVoucherDiscount}
                  customerPrefill={customerPrefill}
                  customerPrefillKey={customerPrefillKey}
                  onOpenCustomerLookup={() => setShowCustomerLookup(true)}
                  highlightSection={highlightBilling}
                />

                {/* <!-- payment info --> */}
                <div className="bg-white shadow-xl rounded-[32px] p-6 sm:p-8 mt-8 border border-[#F3F4F6]">
                  <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#1C274C]">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                        <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        style={{ color: '#D4AF37' }}
                        >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                        </svg>
                    </div>
                    <div>
                      <p className="font-black text-white text-base tracking-tight mb-1 uppercase">Secure Checkout</p>
                      <p className="text-sm text-white/60 font-bold">
                        Your transaction is encrypted. We accept cards, mobile money, and local transfers.
                      </p>
                    </div>
                  </div>
                </div>

                {/* <!-- checkout button --> */}
                <button
                  type="submit"
                  disabled={isSubmitting || showConfirmation || showSuccess}
                  className="w-full flex justify-center items-center gap-3 font-black text-white py-5 px-8 rounded-3xl ease-out duration-300 hover:shadow-[0_20px_50px_rgba(212,175,55,0.3)] transform hover:-translate-y-1 transition-all mt-8 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none uppercase tracking-[0.2em]"
                  style={{
                    backgroundColor: '#D4AF37',
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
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

