"use client";
import React, { use, useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Image from "next/image";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { toast } from "react-hot-toast";
import { useAppSelector, useAppDispatch } from "@/redux/store";
import { useSelector } from "react-redux";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useBranch } from "@/app/context/BranchContext";
import { useSearchParams } from "next/navigation";
import { transformMenuItemsToProducts } from "@/utils/productTransform";
import { useLiveMenu } from "@/hooks/useLiveMenu";
import { addItemToCart } from "@/redux/features/cart-slice";
import { MenuItem } from "@/types/smartsale";
import type { SelectedExtra } from "@/redux/features/cart-slice";
import Link from "next/link";

const ShopDetails = () => {
  const [previewImg, setPreviewImg] = useState(0);
  const { selectedBranch } = useBranch();
  const searchParams = useSearchParams();
  const productIdFromUrl = searchParams.get('id');

  const [quantity, setQuantity] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<SelectedExtra[]>([]);
  const [validationError, setValidationError] = useState<string>('');
  const dispatch = useAppDispatch();
  const { openCartModal } = useCartModalContext();
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const cartTotal = useSelector(selectTotalPrice);

  const [activeTab, setActiveTab] = useState("tabOne");
  const [isAdding, setIsAdding] = useState(false);
  const [flyPos, setFlyPos] = useState({ x: 0, y: 0 });

  const tabs = [
    { id: "tabOne", title: "Description" },
    { id: "tabTwo", title: "Additional Information" },
    { id: "tabThree", title: "Reviews" },
  ];

  // Live menu keeps stock current while the page is open
  const { data: menuData, loading: menuLoading, refresh: refreshMenu } = useLiveMenu(
    productIdFromUrl ? selectedBranch?.id : null
  );
  const loading = menuLoading && !menuData;

  const findMenuItem = (menu?: MenuItem[]) => {
    if (!menu || !productIdFromUrl) return null;
    const urlIdNum = parseInt(productIdFromUrl);
    return menu.find((item) =>
      item.id.toString() === productIdFromUrl || parseInt(item.id) === urlIdNum || item.id.toString() === urlIdNum.toString()
    ) || null;
  };

  const menuItem = React.useMemo(() => findMenuItem(menuData?.menu), [menuData, productIdFromUrl]);
  const apiProduct = React.useMemo(
    () => (menuItem ? transformMenuItemsToProducts([menuItem])[0] : null),
    [menuItem]
  );

  const productFromStorage = useAppSelector((state) => state.productDetailsReducer.value);
  const [storedProduct, setStoredProduct] = useState<any>(null);

  // Read localStorage safely in useEffect (safe for SSR/production)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("productDetails");
      if (saved) setStoredProduct(JSON.parse(saved));
    } catch {}
  }, []);

  // The menu only lists items in stock and on today's schedule, so an item missing from a
  // loaded menu has sold out — keep showing the cached details, but as unavailable
  const soldOut = !!menuData?.success && !!productIdFromUrl && !apiProduct;
  const cachedProduct = storedProduct || productFromStorage;
  const product = apiProduct || (cachedProduct?.title
    ? { ...cachedProduct, quantityAvailable: soldOut ? 0 : cachedProduct.quantityAvailable }
    : cachedProduct);

  useEffect(() => {
    if (product && product.title) {
      try { localStorage.setItem("productDetails", JSON.stringify(product)); } catch {}
    }
  }, [product]);

  const handleExtraToggle = (extra: any, attributeIndex: number, optionIndex?: number, isRadio: boolean = false) => {
    setSelectedExtras(prev => {
      const existingIndex = prev.findIndex(
        e => e.attributeIndex === attributeIndex && e.optionIndex === optionIndex
      );
      const extraPrice = typeof extra === 'object'
        ? (extra.priceChange !== undefined && extra.priceChange !== null ? Number(extra.priceChange) : (parseFloat(extra.price) || 0))
        : 0;
      const extraName = typeof extra === 'object'
        ? (extra.value ?? extra.name ?? extra.title ?? extra.label ?? 'Option')
        : typeof extra === 'string' ? extra : 'Extra';

      let newExtras;
      if (existingIndex >= 0) {
        newExtras = prev.filter((_, idx) => idx !== existingIndex);
      } else {
        let filteredPrev: typeof prev;
        if (isRadio) {
          filteredPrev = prev.filter(e => e.attributeIndex !== attributeIndex);
        } else {
          if (extraPrice === 0) {
            filteredPrev = prev.filter(e => !(e.attributeIndex === attributeIndex && e.price === 0));
          } else {
            filteredPrev = prev;
          }
        }
        newExtras = [...filteredPrev, { name: extraName, price: extraPrice, attributeIndex, optionIndex }];
      }
      if (validationError) setValidationError('');
      return newExtras;
    });
  };

  const calculateTotalPrice = () => {
    if (!product) return 0;
    const basePrice = product.price || product.discountedPrice || 0;
    const extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
    return (basePrice + extrasTotal) * quantity;
  };

  const validateRequiredOptions = (): boolean => {
    if (!menuItem?.attributes || menuItem.attributes.length === 0) return true;
    for (let attributeIndex = 0; attributeIndex < menuItem.attributes.length; attributeIndex++) {
      const hasSelection = selectedExtras.some(extra => extra.attributeIndex === attributeIndex);
      if (!hasSelection) return false;
    }
    return true;
  };

  const [checkingStock, setCheckingStock] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    if (!product || checkingStock) return;

    setFlyPos({ x: e.clientX, y: e.clientY });

    // Re-check live stock right before adding, so a dish that sold out since the page loaded can't be added
    setCheckingStock(true);
    const fresh = await refreshMenu();
    setCheckingStock(false);
    const freshItem = fresh?.success ? findMenuItem(fresh.menu) : menuItem;

    const quantityAvailable = freshItem ? freshItem.quantityAvailable || 0 : 0;
    if (quantityAvailable <= 0) {
      toast.error(`Sorry, ${product.title} just sold out.`);
      return;
    }
    if (quantity > quantityAvailable) {
      setValidationError(`Only ${quantityAvailable} item(s) available.`);
      return;
    }
    if (!validateRequiredOptions()) {
      setValidationError('Please select all required options before adding to cart.');
      setTimeout(() => {
        const optionsSection = document.querySelector('[data-options-section]');
        if (optionsSection) optionsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    
    setValidationError('');
    setIsAdding(true);
    setTimeout(() => setIsAdding(false), 1000);

    dispatch(addItemToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      discountedPrice: product.price,
      quantity: quantity,
      imgs: product.imgs,
      selectedExtras: selectedExtras.length > 0 ? selectedExtras : undefined,
    }));
    
    toast.success(`${quantity} × ${product.title} added to cart!`, {
      style: { borderRadius: '12px', background: '#16a34a', color: '#fff', fontWeight: 'bold', fontSize: '14px' },
      iconTheme: { primary: '#D4AF37', secondary: '#fff' },
    });
  };

  if (loading) {
    return (
      <>
        <Breadcrumb title={"Shop Details"} pages={["shop details"]} />
        <section className="py-20">
          <div className="max-w-[1170px] w-full mx-auto px-4 text-center">
            <p className="text-dark text-lg">Loading product details...</p>
          </div>
        </section>
      </>
    );
  }

  if (!loading && (!product || !product.title || product.title === "")) {
    return (
      <>
        <Breadcrumb title={"Shop Details"} pages={["shop details"]} />
        <section className="py-20">
          <div className="max-w-[1170px] w-full mx-auto px-4 text-center">
            <p className="text-dark mb-4">
              {!selectedBranch
                ? "Please select a branch first"
                : productIdFromUrl
                  ? `Product not found (ID: ${productIdFromUrl})`
                  : "No product selected"}
            </p>
            {!selectedBranch ? (
              <p className="text-dark-4 mb-4">Use the branch selector in the header to choose a branch</p>
            ) : (
              <Link href="/shop-with-sidebar" className="text-blue hover:underline">Return to shop</Link>
            )}
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumb title={"Shop Details"} pages={["shop details"]} />

      {product && product.title ? (
        <>
          {/* ===== PREMIUM PRODUCT DETAIL ===== */}
          <section className="py-10 lg:py-16 bg-white">
            <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 xl:px-16">
              <div className="flex flex-col lg:flex-row gap-10 xl:gap-20">

                {/* LEFT: IMAGE */}
                <div className="w-full lg:w-[45%] flex-shrink-0">
                  <div
                    className="w-full aspect-square rounded-3xl shadow-xl flex items-center justify-center overflow-hidden relative"
                    style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}
                  >
                    {product.imgs?.previews?.[previewImg] ? (
                      <Image
                        src={product.imgs.previews[previewImg]}
                        alt={product.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        className="object-contain p-8"
                        priority
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-4">
                        <svg className="w-32 h-32" style={{ color: "#9CA3AF" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xl font-medium" style={{ color: "#6B7280" }}>No image available</span>
                      </div>
                    )}
                    {product?.quantityAvailable !== undefined && product.quantityAvailable <= 0 && (
                      <div className="absolute top-5 left-5 bg-red text-white font-black text-sm uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
                        SOLD OUT
                      </div>
                    )}
                  </div>

                  {product.imgs?.thumbnails && product.imgs.thumbnails.length > 0 && (
                    <div className="flex gap-3 mt-5 flex-wrap">
                      {product.imgs.thumbnails.map((thumb: string, key: number) => (
                        <button
                          key={key}
                          onClick={() => setPreviewImg(key)}
                          className="w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all duration-200 flex-shrink-0"
                          style={key === previewImg
                            ? { borderColor: "#16a34a", boxShadow: "0 4px 12px rgba(22,163,74,0.2)", transform: "scale(1.05)" }
                            : { borderColor: "#E5E7EB" }
                          }
                        >
                          <Image src={thumb} alt={`thumbnail ${key + 1}`} width={80} height={80} className="object-cover w-full h-full" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT: INFO */}
                <div className="flex-1 flex flex-col gap-6">

                  {/* Title */}
                  <div>
                    <span className="text-sm font-bold text-yellow uppercase tracking-[0.3em] block mb-2">Authentic Taste</span>
                    <h1 className="text-4xl sm:text-5xl font-black text-dark leading-tight tracking-tight mb-4">
                      {product.title}
                    </h1>
                    {product?.quantityAvailable !== undefined && product.quantityAvailable > 0 ? (
                      <span
                        className="inline-flex items-center gap-2 font-bold text-sm px-4 py-2 rounded-full"
                        style={{ background: "#DAF8E6", color: "#1A8245", border: "1px solid #82E6AC" }}
                      >
                        <span className="w-2.5 h-2.5 rounded-full animate-pulse inline-block" style={{ background: "#22AD5C" }}></span>
                        In Stock
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-2 font-bold text-sm px-4 py-2 rounded-full"
                        style={{ background: "#FEF3F3", color: "#E10E0E", border: "1px solid #FBC0C0" }}
                      >
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: "#D4AF37" }}></span>
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Price Card */}
                  <div
                    className="rounded-3xl p-6"
                    style={{ background: "linear-gradient(135deg, #16a34a 0%, #374151 100%)" }}
                  >
                    <div className="flex items-end justify-between flex-wrap gap-4">
                      <div>
                        <p className="text-sm font-medium uppercase tracking-widest mb-1" style={{ color: "#9CA3AF" }}>Price</p>
                        <p className="text-5xl font-black tracking-tight" style={{ color: "#ffffff" }}>
                          GHC {product.price?.toFixed(2)}
                        </p>
                      </div>
                      {menuItem?.attributes && menuItem.attributes.length > 0 && selectedExtras.length > 0 && (
                        <div className="text-right">
                          <p className="text-sm font-medium mb-1" style={{ color: "#9CA3AF" }}>Selected Extras</p>
                          <p className="text-2xl font-bold text-yellow">
                            +GHC {selectedExtras.reduce((sum, e) => sum + e.price, 0).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                    <div
                      className="mt-4 pt-4 flex items-center justify-between"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}
                    >
                      <span className="font-medium" style={{ color: "#D1D5DB" }}>
                        Total ({quantity} item{quantity > 1 ? 's' : ''})
                      </span>
                      <span className="text-3xl font-black" style={{ color: "#ffffff" }}>
                        GHC {calculateTotalPrice().toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Customise Options */}
                  {menuItem?.attributes && menuItem.attributes.length > 0 && (
                    <div className="flex flex-col gap-6" data-options-section>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-black text-dark">Customise Your Order</h3>
                        <span className="bg-red text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Required</span>
                      </div>

                      {validationError && (
                        <div
                          className="rounded-xl p-4 flex items-start gap-3"
                          style={{ background: "#FFFBEA", borderLeft: "4px solid #D4AF37" }}
                        >
                          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#D4AF37" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="font-semibold text-sm" style={{ color: "#E10E0E" }}>{validationError}</p>
                        </div>
                      )}

                      {menuItem.attributes.map((attribute: any, attributeIndex: number) => {
                        const attributeName = attribute.name || attribute.title || `Option ${attributeIndex + 1}`;
                        let options: any[] = [];
                        if (attribute.options) {
                          if (Array.isArray(attribute.options)) options = attribute.options;
                          else if (typeof attribute.options === 'string') options = attribute.options.split(',').map((opt: string) => opt.trim());
                          else options = [attribute.options];
                        } else if (Array.isArray(attribute)) {
                          options = attribute;
                        } else {
                          options = [attribute];
                        }
                        const getOptPrice = (o: any) => typeof o === 'object'
                          ? (o.priceChange !== undefined && o.priceChange !== null ? Number(o.priceChange) : (parseFloat(o.price) || 0))
                          : 0;
                        const hasPricedOption = options.some((o: any) => getOptPrice(o) > 0);
                        const isRadio = !hasPricedOption;
                        const hasSelection = selectedExtras.some(e => e.attributeIndex === attributeIndex);

                        return (
                          <div key={attributeIndex} className="flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                              <h4
                                className="text-lg font-bold"
                                style={{ color: !hasSelection ? "#D4AF37" : "#16a34a" }}
                              >
                                {attributeName}
                              </h4>
                              {!hasSelection && (
                                <span className="text-sm font-semibold" style={{ color: "#D4AF37" }}>* Select one</span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {options.map((option: any, optionIndex: number) => {
                                const optionName = typeof option === 'object'
                                  ? (option.value ?? option.name ?? option.title ?? option.label ?? 'Option')
                                  : String(option);
                                const optionPrice = getOptPrice(option);
                                const isSelected = selectedExtras.some(
                                  e => e.attributeIndex === attributeIndex && e.optionIndex === optionIndex
                                );
                                return (
                                  <button
                                    key={optionIndex}
                                    type="button"
                                    onClick={() => handleExtraToggle(option, attributeIndex, optionIndex, isRadio)}
                                    className="px-5 py-3 rounded-2xl font-semibold text-sm border-2 transition-all duration-200 cursor-pointer flex items-center gap-2"
                                    style={isSelected
                                      ? { background: "#16a34a", borderColor: "#16a34a", color: "#ffffff", transform: "scale(1.05)", boxShadow: "0 4px 12px rgba(22,163,74,0.3)" }
                                      : { background: "#ffffff", borderColor: "#D1D5DB", color: "#374151" }
                                    }
                                  >
                                    {optionName}
                                    {optionPrice > 0 && (
                                      <span style={{ fontSize: "11px", fontWeight: 700, color: isSelected ? "#FBBF24" : "#D4AF37" }}>
                                        +GHC {optionPrice.toFixed(2)}
                                      </span>
                                    )}
                                    {optionPrice === 0 && hasPricedOption && (
                                      <span style={{ fontSize: "11px", color: isSelected ? "#9CA3AF" : "#6B7280" }}>incl.</span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {selectedExtras.length > 0 && (
                        <div className="rounded-2xl p-4" style={{ background: "#F3F4F6", border: "1px solid #E5E7EB" }}>
                          <p className="text-sm font-bold uppercase tracking-wide mb-2" style={{ color: "#6B7280" }}>Your Selection</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedExtras.map((extra, idx) => (
                              <span
                                key={idx}
                                className="text-sm font-semibold px-3 py-1.5 rounded-full"
                                style={{ background: "#ffffff", border: "1px solid #E5E7EB", color: "#495270", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
                              >
                                {extra.name}{extra.price > 0 ? ` +GHC ${extra.price.toFixed(2)}` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quantity */}
                  <div className="flex flex-col gap-3">
                    <h4 className="text-lg font-bold text-dark">Quantity</h4>
                    <div
                      className="flex items-center rounded-2xl overflow-hidden w-fit"
                      style={{ border: "2px solid #E5E7EB" }}
                    >
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        className="flex items-center justify-center w-14 h-14 text-2xl font-bold transition-colors"
                        style={{ color: "#374151" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#F3F4F6")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                        onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                      >
                        −
                      </button>
                      <span
                        className="flex items-center justify-center w-16 h-14 text-2xl font-black text-dark"
                        style={{ borderLeft: "2px solid #E5E7EB", borderRight: "2px solid #E5E7EB" }}
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        className="flex items-center justify-center w-14 h-14 text-2xl font-bold transition-colors"
                        style={{ color: "#374151" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#F3F4F6")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                        onClick={() => {
                          const avail = product?.quantityAvailable || 999;
                          if (quantity < avail) setQuantity(quantity + 1);
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* CTAs */}
                  <div className="flex flex-col gap-3 pt-2">
                    <div className="flex flex-col min-[480px]:flex-row gap-3">
                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(e)}
                        disabled={
                          (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0) ||
                          (menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions())
                        }
                        className="flex-1 min-w-0 py-4 sm:py-5 px-4 sm:px-6 rounded-2xl font-black text-base sm:text-xl tracking-wide transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 shadow-lg"
                        style={
                          (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0) ||
                          (menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions())
                            ? { background: "#E5E7EB", color: "#9CA3AF", cursor: "not-allowed" }
                            : { background: "#16a34a", color: "#ffffff" }
                        }
                        onMouseEnter={(e) => {
                          const disabled = (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0) ||
                            (menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions());
                          if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = "#D4AF37";
                        }}
                        onMouseLeave={(e) => {
                          const disabled = (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0) ||
                            (menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions());
                          if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = "#16a34a";
                        }}
                      >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 9M7 13l2.5 9m6-9v9m-6-9v9" />
                        </svg>
                        <span className="truncate">
                          {product?.quantityAvailable !== undefined && product.quantityAvailable <= 0
                            ? 'Sold Out'
                            : checkingStock
                              ? 'Checking stock...'
                              : 'Add to Cart'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openCartModal()}
                        className="flex min-[480px]:flex-col min-[480px]:justify-center items-center justify-center gap-2 min-[480px]:gap-0.5 w-full min-[480px]:w-[10rem] lg:w-[11rem] shrink-0 py-4 sm:py-5 px-4 sm:px-5 rounded-2xl bg-[#16a34a] text-white shadow-[0_10px_24px_rgba(22,163,74,0.22)] hover:bg-[#15803d] transition-all"
                        aria-label="Open basket"
                      >
                        <div className="relative flex items-center gap-2 min-[480px]:flex-col min-[480px]:gap-0">
                          <div className="relative">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M16 10a4 4 0 01-8 0" />
                            </svg>
                            {cartItems.length > 0 && (
                              <span className="absolute -top-2 -right-2 min-w-[1.25rem] h-5 px-1 bg-[#D4AF37] text-white text-[10px] font-black rounded-full flex items-center justify-center">
                                {cartItems.length}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col items-start min-[480px]:items-center text-left min-[480px]:text-center">
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-75 leading-none">Basket</span>
                            <span className="text-sm sm:text-base font-bold leading-tight mt-0.5">
                              GHC {cartTotal.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>

                    <Link
                      href="/shop-with-sidebar"
                      className="w-full py-3.5 sm:py-4 px-6 sm:px-8 rounded-2xl font-bold text-base sm:text-lg text-dark bg-white transition-all text-center block hover:bg-gray-50"
                      style={{ border: "2px solid #E5E7EB" }}
                    >
                      ← Browse More Dishes
                    </Link>
                  </div>

                  {product?.quantityAvailable !== undefined && (
                    <div
                      className="flex items-center gap-2 text-sm rounded-xl px-4 py-3"
                      style={{ color: "#6B7280", background: "#F9FAFB", border: "1px solid #E5E7EB" }}
                    >
                      <svg className="w-4 h-4 flex-shrink-0" style={{ color: "#9CA3AF" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>
                        {product.quantityAvailable > 0
                          ? `${product.quantityAvailable} portions available today`
                          : 'Currently unavailable — check back later'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* TABS */}
          <section className="py-12" style={{ background: "#F3F4F6", borderTop: "1px solid #E5E7EB" }}>
            <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 xl:px-16">
              <div
                className="flex gap-1 rounded-2xl p-1.5 mb-8 w-full max-w-lg"
                style={{ background: "#ffffff", border: "1px solid #E5E7EB", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-200"
                    style={activeTab === tab.id
                      ? { background: "#16a34a", color: "#ffffff", boxShadow: "0 2px 8px rgba(22,163,74,0.3)" }
                      : { color: "#6B7280", background: "transparent" }
                    }
                  >
                    {tab.title}
                  </button>
                ))}
              </div>

              {activeTab === 'tabOne' && (
                <div
                  className="rounded-3xl p-8 lg:p-12 max-w-4xl"
                  style={{ background: "#ffffff", border: "1px solid #E5E7EB" }}
                >
                  <h2 className="text-3xl font-black text-dark mb-6">About This Dish</h2>
                  {product.description ? (
                    <div className="text-lg leading-relaxed" style={{ color: "#6B7280" }} dangerouslySetInnerHTML={{ __html: product.description }} />
                  ) : (
                    <p className="text-lg" style={{ color: "#9CA3AF" }}>No description available for this dish.</p>
                  )}
                </div>
              )}

              {activeTab === 'tabTwo' && (
                <div
                  className="rounded-3xl p-8 lg:p-12 max-w-2xl"
                  style={{ background: "#ffffff", border: "1px solid #E5E7EB" }}
                >
                  <h2 className="text-3xl font-black text-dark mb-6">Product Details</h2>
                  <div className="flex flex-col" style={{ borderColor: "#E5E7EB" }}>
                    {product.sku && (
                      <div className="flex justify-between py-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
                        <span className="font-semibold" style={{ color: "#6B7280" }}>SKU</span>
                        <span className="font-bold text-dark">{product.sku}</span>
                      </div>
                    )}
                    {(product as any).originalCategory && (
                      <div className="flex justify-between py-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
                        <span className="font-semibold" style={{ color: "#6B7280" }}>Category</span>
                        <span className="font-bold text-dark">{(product as any).originalCategory}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-4" style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <span className="font-semibold" style={{ color: "#6B7280" }}>Stock Status</span>
                      <span className={`font-bold ${product.quantityAvailable > 0 ? 'text-green' : 'text-red'}`}>
                        {product.quantityAvailable > 0 ? `In Stock (${product.quantityAvailable} available)` : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="flex justify-between py-4">
                      <span className="font-semibold" style={{ color: "#6B7280" }}>Price</span>
                      <span className="font-black text-2xl text-dark">GHC {product.price?.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tabThree' && (
                <div
                  className="rounded-3xl p-8 lg:p-12 max-w-2xl text-center"
                  style={{ background: "#ffffff", border: "1px solid #E5E7EB" }}
                >
                  <div className="text-6xl mb-4">⭐</div>
                  <h2 className="text-3xl font-black text-dark mb-3">No Reviews Yet</h2>
                  <p className="text-lg" style={{ color: "#9CA3AF" }}>Be the first to try this dish and share your experience!</p>
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}

      {/* FLY TO CART ANIMATION */}
      {isAdding && (
        <div 
          className="fixed z-[9999] pointer-events-none rounded-2xl overflow-hidden shadow-2xl transition-all duration-700 ease-in-out"
          style={{
            width: '80px',
            height: '80px',
            left: flyPos.x - 40,
            top: flyPos.y - 40,
            transform: isAdding ? 'translate(calc(100vw - 120px - ' + flyPos.x + 'px), calc(40px - ' + flyPos.y + 'px)) scale(0.1)' : 'scale(1)',
            opacity: isAdding ? 0 : 1,
            background: '#ffffff',
            border: '2px solid #16a34a'
          }}
        >
          <Image 
            src={product.imgs?.previews?.[0] || '/images/placeholder.png'} 
            alt="fly" 
            fill 
            className="object-cover" 
          />
        </div>
      )}
    </>
  );
};

export default ShopDetails;
