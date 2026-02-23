"use client";
import React, { use, useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Image from "next/image";
import { useAppSelector, useAppDispatch } from "@/redux/store";
import { useBranch } from "@/app/context/BranchContext";
import { useSearchParams } from "next/navigation";
import { transformMenuItemsToProducts, sortProductsByStock } from "@/utils/productTransform";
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
  const [loading, setLoading] = useState(false);
  const [apiProduct, setApiProduct] = useState<any>(null);
  const [menuItem, setMenuItem] = useState<MenuItem | null>(null); // Store full MenuItem with attributes
  const [selectedExtras, setSelectedExtras] = useState<SelectedExtra[]>([]); // Track selected extras
  const [validationError, setValidationError] = useState<string>(''); // Track validation errors
  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState("tabOne");

  const tabs = [
    {
      id: "tabOne",
      title: "Description",
    },
    {
      id: "tabTwo",
      title: "Additional Information",
    },
    {
      id: "tabThree",
      title: "Reviews",
    },
  ];

  // Fetch product from API if productId is in URL
  useEffect(() => {
    async function fetchProduct() {
      if (!productIdFromUrl) {
        console.log('⚠️ No product ID in URL');
        return;
      }
      
      if (!selectedBranch) {
        console.log('⚠️ No branch selected');
        return;
      }

      try {
        setLoading(true);
        console.log(`🔍 Fetching product ${productIdFromUrl} from branch ${selectedBranch.id}`);
        const response = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await response.json();

        if (data.success && data.menu) {
          console.log(`✅ Menu loaded: ${data.menu.length} items`);
          console.log(`🔍 Looking for product ID: ${productIdFromUrl} (type: ${typeof productIdFromUrl})`);
          
          // Find the MenuItem (with attributes) first - try both string and number matching
          const foundMenuItem = data.menu.find((item: MenuItem) => {
            const itemIdStr = item.id.toString();
            const itemIdNum = parseInt(item.id);
            const urlIdNum = parseInt(productIdFromUrl || '');
            return itemIdStr === productIdFromUrl || itemIdNum === urlIdNum || itemIdStr === urlIdNum.toString();
          });
          
          console.log(`📦 Found MenuItem:`, foundMenuItem ? `Yes - ${foundMenuItem.name}` : 'No');
          
          if (foundMenuItem) {
            setMenuItem(foundMenuItem);
            console.log('✅ MenuItem set:', foundMenuItem.name);
          }
          
          // Also get transformed product for display - try both string and number matching
          const transformedProducts = transformMenuItemsToProducts(data.menu);
          const foundProduct = transformedProducts.find((p: any) => {
            const pIdStr = p.id.toString();
            const urlIdNum = parseInt(productIdFromUrl || '');
            return pIdStr === productIdFromUrl || p.id === urlIdNum || pIdStr === urlIdNum.toString();
          });
          
          console.log(`📦 Found transformed product:`, foundProduct ? `Yes - ${foundProduct.title}` : 'No');
          
          if (foundProduct) {
            console.log('✅ Product found:', foundProduct.title);
            setApiProduct(foundProduct);
          } else {
            console.error('❌ Product not found!');
            console.log('Available product IDs (first 10):', transformedProducts.slice(0, 10).map((p: any) => ({ id: p.id, title: p.title })));
            console.log('Looking for:', productIdFromUrl);
          }
        } else {
          console.error('❌ Failed to load menu:', data);
        }
      } catch (error) {
        console.error('❌ Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [productIdFromUrl, selectedBranch]);

  const alreadyExist = localStorage.getItem("productDetails");
  const productFromStorage = useAppSelector(
    (state) => state.productDetailsReducer.value
  );

  // Use API product if available, otherwise use Redux/localStorage
  const product = apiProduct || (alreadyExist ? JSON.parse(alreadyExist) : productFromStorage);
  
  // Debug logging
  useEffect(() => {
    console.log('🔍 ShopDetails State:', {
      productIdFromUrl,
      selectedBranch: selectedBranch?.id,
      loading,
      hasApiProduct: !!apiProduct,
      hasMenuItem: !!menuItem,
      productTitle: product?.title,
      productId: product?.id
    });
  }, [productIdFromUrl, selectedBranch, loading, apiProduct, menuItem, product]);

  useEffect(() => {
    if (product && product.title) {
      localStorage.setItem("productDetails", JSON.stringify(product));
    }
  }, [product]);


  // Handle extra selection
  const handleExtraToggle = (extra: any, attributeIndex: number, optionIndex?: number, isRadio: boolean = false) => {
    setSelectedExtras(prev => {
      // Check if this extra is already selected
      const existingIndex = prev.findIndex(
        e => e.attributeIndex === attributeIndex && e.optionIndex === optionIndex
      );

      // Compute price and name (needed for "included vs priced" logic)
      const extraPrice = typeof extra === 'object'
        ? (extra.priceChange !== undefined && extra.priceChange !== null ? Number(extra.priceChange) : (parseFloat(extra.price) || 0))
        : 0;
      const extraName = typeof extra === 'object'
        ? (extra.value ?? extra.name ?? extra.title ?? extra.label ?? 'Option')
        : typeof extra === 'string' ? extra : 'Extra';

      let newExtras;
      if (existingIndex >= 0) {
        // Remove if already selected (toggle off)
        newExtras = prev.filter((_, idx) => idx !== existingIndex);
      } else {
        // When adding a new selection:
        let filteredPrev: typeof prev;
        if (isRadio) {
          // All options free (e.g. Plate/Pack): only one choice per attribute
          filteredPrev = prev.filter(e => e.attributeIndex !== attributeIndex);
        } else {
          // Attribute has priced options (e.g. Protein): only ONE included allowed, MULTIPLE priced allowed
          if (extraPrice === 0) {
            // New selection is "included" — remove any other included selection in this attribute
            filteredPrev = prev.filter(e => !(e.attributeIndex === attributeIndex && e.price === 0));
          } else {
            // New selection is priced — allow multiple, don't remove others
            filteredPrev = prev;
          }
        }

        newExtras = [...filteredPrev, {
          name: extraName,
          price: extraPrice,
          attributeIndex,
          optionIndex,
        }];
      }

      // Clear validation error when user makes a selection
      if (validationError) {
        setValidationError('');
      }

      return newExtras;
    });
  };

  // Calculate total price including extras
  const calculateTotalPrice = () => {
    if (!product) return 0;
    const basePrice = product.price || product.discountedPrice || 0;
    const extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
    return (basePrice + extrasTotal) * quantity;
  };

  // Check if all required options/extras are selected
  const validateRequiredOptions = (): boolean => {
    if (!menuItem?.attributes || menuItem.attributes.length === 0) {
      return true; // No options required
    }

    // Check if all attributes have at least one option selected
    for (let attributeIndex = 0; attributeIndex < menuItem.attributes.length; attributeIndex++) {
      const hasSelection = selectedExtras.some(
        extra => extra.attributeIndex === attributeIndex
      );
      
      if (!hasSelection) {
        return false; // This attribute has no selection
      }
    }

    return true; // All attributes have selections
  };

  // Handle add to cart
  const handleAddToCart = () => {
    if (!product) return;
    
    // Check if product is out of stock
    const quantityAvailable = product.quantityAvailable || 0;
    if (quantityAvailable <= 0) {
      setValidationError('This item is currently out of stock.');
      return;
    }

    // Check if requested quantity exceeds available quantity
    if (quantity > quantityAvailable) {
      setValidationError(`Only ${quantityAvailable} item(s) available. Please reduce the quantity.`);
      return;
    }
    
    // Validate that all required options/extras are selected
    if (!validateRequiredOptions()) {
      setValidationError('Please select all required options before adding to cart.');
      // Scroll to the options section
      setTimeout(() => {
        const optionsSection = document.querySelector('[data-options-section]');
        if (optionsSection) {
          optionsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      return;
    }

    // Clear any previous validation errors
    setValidationError('');
    
    dispatch(
      addItemToCart({
        id: product.id,
        title: product.title,
        price: product.price,
        discountedPrice: product.price, // Use base price
        quantity: quantity,
        imgs: product.imgs,
        selectedExtras: selectedExtras.length > 0 ? selectedExtras : undefined,
      })
    );
    
    // Show success message or notification
    alert(`Added ${quantity} ${product.title}${selectedExtras.length > 0 ? ' with extras' : ''} to cart!`);
  };

  // Show loading state
  if (loading) {
    return (
      <>
        <Breadcrumb title={"Shop Details"} pages={["shop details"]} />
        <section className="overflow-hidden relative pb-20 pt-5 lg:pt-20 xl:pt-28">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center py-20">
              <p className="text-dark">Loading product details...</p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Show error/not found state
  if (!loading && (!product || !product.title || product.title === "")) {
    return (
      <>
        <Breadcrumb title={"Shop Details"} pages={["shop details"]} />
        <section className="overflow-hidden relative pb-20 pt-5 lg:pt-20 xl:pt-28">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <div className="text-center py-20">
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
                <Link href="/shop-with-sidebar" className="text-blue hover:underline">
                  Return to shop
                </Link>
              )}
            </div>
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
          <section className="overflow-hidden relative pb-20 pt-5 lg:pt-20 xl:pt-28">
            <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
              <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-17.5">
                <div className="lg:max-w-[570px] w-full">
                  <div className="lg:min-h-[512px] rounded-lg shadow-1 bg-gray-2 p-4 sm:p-7.5 relative flex items-center justify-center">
                    {product.imgs?.previews?.[previewImg] ? (
                      <Image
                        src={product.imgs.previews[previewImg]}
                        alt={product.title}
                        width={500}
                        height={500}
                        className="object-contain"
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full">
                        <div className="text-center">
                          <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-gray-500">No image available</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ?  &apos;border-blue &apos; :  &apos;border-transparent&apos; */}
                  <div className="flex flex-wrap sm:flex-nowrap gap-4.5 mt-6">
                    {product.imgs?.thumbnails.map((item, key) => (
                      <button
                        onClick={() => setPreviewImg(key)}
                        key={key}
                        className={`flex items-center justify-center w-15 sm:w-25 h-15 sm:h-25 overflow-hidden rounded-lg bg-gray-2 shadow-1 ease-out duration-200 border-2 hover:border-blue ${key === previewImg
                          ? "border-blue"
                          : "border-transparent"
                          }`}
                      >
                        <Image
                          width={50}
                          height={50}
                          src={item}
                          alt="thumbnail"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* <!-- product content --> */}
                <div className="max-w-[539px] w-full">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-xl sm:text-2xl xl:text-custom-3 text-dark">
                      {product.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-5.5 mb-4.5">
                    <div className="flex items-center gap-2.5">
                      {/* <!-- stars --> */}
                      <div className="flex items-center gap-1">
                        <svg
                          className="fill-[#FFA645]"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <g clipPath="url(#clip0_375_9172)">
                            <path
                              d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_375_9172">
                              <rect width="18" height="18" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>

                        <svg
                          className="fill-[#FFA645]"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <g clipPath="url(#clip0_375_9172)">
                            <path
                              d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_375_9172">
                              <rect width="18" height="18" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>

                        <svg
                          className="fill-[#FFA645]"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <g clipPath="url(#clip0_375_9172)">
                            <path
                              d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_375_9172">
                              <rect width="18" height="18" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>

                        <svg
                          className="fill-[#FFA645]"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <g clipPath="url(#clip0_375_9172)">
                            <path
                              d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_375_9172">
                              <rect width="18" height="18" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>

                        <svg
                          className="fill-[#FFA645]"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <g clipPath="url(#clip0_375_9172)">
                            <path
                              d="M16.7906 6.72187L11.7 5.93438L9.39377 1.09688C9.22502 0.759375 8.77502 0.759375 8.60627 1.09688L6.30002 5.9625L1.23752 6.72187C0.871891 6.77812 0.731266 7.25625 1.01252 7.50938L4.69689 11.3063L3.82502 16.6219C3.76877 16.9875 4.13439 17.2969 4.47189 17.0719L9.05627 14.5687L13.6125 17.0719C13.9219 17.2406 14.3156 16.9594 14.2313 16.6219L13.3594 11.3063L17.0438 7.50938C17.2688 7.25625 17.1563 6.77812 16.7906 6.72187Z"
                              fill=""
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_375_9172">
                              <rect width="18" height="18" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(product?.quantityAvailable !== undefined && product.quantityAvailable > 0) ? (
                        <>
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <g clipPath="url(#clip0_375_9221)">
                              <path
                                d="M10 0.5625C4.78125 0.5625 0.5625 4.78125 0.5625 10C0.5625 15.2188 4.78125 19.4688 10 19.4688C15.2188 19.4688 19.4688 15.2188 19.4688 10C19.4688 4.78125 15.2188 0.5625 10 0.5625ZM10 18.0625C5.5625 18.0625 1.96875 14.4375 1.96875 10C1.96875 5.5625 5.5625 1.96875 10 1.96875C14.4375 1.96875 18.0625 5.59375 18.0625 10.0312C18.0625 14.4375 14.4375 18.0625 10 18.0625Z"
                                fill="#22AD5C"
                              />
                              <path
                                d="M12.6875 7.09374L8.9688 10.7187L7.2813 9.06249C7.00005 8.78124 6.56255 8.81249 6.2813 9.06249C6.00005 9.34374 6.0313 9.78124 6.2813 10.0625L8.2813 12C8.4688 12.1875 8.7188 12.2812 8.9688 12.2812C9.2188 12.2812 9.4688 12.1875 9.6563 12L13.6875 8.12499C13.9688 7.84374 13.9688 7.40624 13.6875 7.12499C13.4063 6.84374 12.9688 6.84374 12.6875 7.09374Z"
                                fill="#22AD5C"
                              />
                            </g>
                            <defs>
                              <clipPath id="clip0_375_9221">
                                <rect width="20" height="20" fill="white" />
                              </clipPath>
                            </defs>
                          </svg>
                          <span className="text-green"> In Stock </span>
                        </>
                      ) : (
                        <>
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <circle cx="10" cy="10" r="9" stroke="#DC2626" strokeWidth="2"/>
                            <path d="M7 7L13 13M13 7L7 13" stroke="#DC2626" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                          <span className="text-red"> Out of Stock </span>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="font-medium text-custom-1 mb-4.5">
                    <span className="text-sm sm:text-base text-dark">
                      Base Price: GHC {product.price.toFixed(2)}
                    </span>
                    {menuItem?.attributes && menuItem.attributes.length > 0 && (
                      <div className="mt-2">
                        <span className="text-sm text-dark">
                          Extras: GHC {selectedExtras.reduce((sum, e) => sum + e.price, 0).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="mt-2">
                      <span className="text-lg font-semibold text-blue">
                        Total: GHC {calculateTotalPrice().toFixed(2)}
                      </span>
                    </div>
                  </h3>

                  <ul className="flex flex-col gap-2">
                    <li className="flex items-center gap-2.5">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M13.3589 8.35863C13.603 8.11455 13.603 7.71882 13.3589 7.47475C13.1149 7.23067 12.7191 7.23067 12.4751 7.47475L8.75033 11.1995L7.5256 9.97474C7.28152 9.73067 6.8858 9.73067 6.64172 9.97474C6.39764 10.2188 6.39764 10.6146 6.64172 10.8586L8.30838 12.5253C8.55246 12.7694 8.94819 12.7694 9.19227 12.5253L13.3589 8.35863Z"
                          fill="#3C50E0"
                        />
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M10.0003 1.04169C5.05277 1.04169 1.04199 5.05247 1.04199 10C1.04199 14.9476 5.05277 18.9584 10.0003 18.9584C14.9479 18.9584 18.9587 14.9476 18.9587 10C18.9587 5.05247 14.9479 1.04169 10.0003 1.04169ZM2.29199 10C2.29199 5.74283 5.74313 2.29169 10.0003 2.29169C14.2575 2.29169 17.7087 5.74283 17.7087 10C17.7087 14.2572 14.2575 17.7084 10.0003 17.7084C5.74313 17.7084 2.29199 14.2572 2.29199 10Z"
                          fill="#3C50E0"
                        />
                      </svg>
                    </li>
                  </ul>

                  <form onSubmit={(e) => e.preventDefault()}>
                    {/* Product Options & Extras */}
                    {menuItem?.attributes && menuItem.attributes.length > 0 && (
                      <div className="flex flex-col gap-4.5 border-y border-gray-3 mt-7.5 mb-9 py-9" data-options-section>
                        <div className="flex items-center gap-2 mb-4">
                          <h3 className="font-medium text-lg text-dark">Product Options & Extras</h3>
                          <span className="text-red-600 font-semibold">*</span>
                          <span className="text-sm text-dark-4">(Required)</span>
                        </div>
                        {validationError && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                            <p className="text-red-600 text-sm font-medium flex items-center gap-2">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {validationError}
                            </p>
                          </div>
                        )}
                        
                        {menuItem.attributes.map((attribute: any, attributeIndex: number) => {
                          // Handle different attribute structures
                          const attributeName = attribute.name || attribute.title || `Option ${attributeIndex + 1}`;
                          
                          // Handle options - can be array, comma-separated string, or single value
                          let options: any[] = [];
                          if (attribute.options) {
                            if (Array.isArray(attribute.options)) {
                              options = attribute.options;
                            } else if (typeof attribute.options === 'string') {
                              // Split comma-separated string into array
                              options = attribute.options.split(',').map((opt: string) => opt.trim());
                            } else {
                              options = [attribute.options];
                            }
                          } else if (Array.isArray(attribute)) {
                            options = attribute;
                          } else {
                            options = [attribute];
                          }
                          
                          // Check if this attribute has a selection
                          const hasSelection = selectedExtras.some(
                            e => e.attributeIndex === attributeIndex
                          );
                          // Single select (radio) when all options are free; multi select (checkbox) when any option has a price
                          const getOptPrice = (o: any) => typeof o === 'object'
                            ? (o.priceChange !== undefined && o.priceChange !== null ? Number(o.priceChange) : (parseFloat(o.price) || 0))
                            : 0;
                          const hasPricedOption = options.some((o: any) => getOptPrice(o) > 0);
                          const isRadio = !hasPricedOption;
                          
                          return (
                            <div key={attributeIndex} className="flex flex-col gap-3">
                              <div className="min-w-[120px]">
                                <h4 className={`font-medium ${!hasSelection ? 'text-red-600' : 'text-dark'}`}>
                                  {attributeName}:
                                  {!hasSelection && <span className="text-red-600 ml-1">*</span>}
                                </h4>
                              </div>

                              <div className="flex flex-wrap items-center gap-4">
                                {options.map((option: any, optionIndex: number) => {
                                  // API shape: { value, priceChange }; legacy: { name, price }
                                  const optionName = typeof option === 'object'
                                    ? (option.value ?? option.name ?? option.title ?? option.label ?? 'Option')
                                    : String(option);
                                  const optionPrice = getOptPrice(option);
                                  const optionId = `attr-${attributeIndex}-opt-${optionIndex}`;
                                  const isSelected = selectedExtras.some(
                                    e => e.attributeIndex === attributeIndex && e.optionIndex === optionIndex
                                  );

                                  return (
                                    <label
                                      key={optionIndex}
                                      htmlFor={optionId}
                                      className="flex cursor-pointer select-none items-center gap-2"
                                    >
                                      <div className="relative">
                                        <input
                                          type={isRadio ? "radio" : "checkbox"}
                                          name={isRadio ? `attribute-${attributeIndex}` : undefined}
                                          id={optionId}
                                          className="sr-only"
                                          checked={isSelected}
                                          onChange={() => handleExtraToggle(option, attributeIndex, optionIndex, isRadio)}
                                        />

                                        <div
                                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                                            isSelected
                                              ? "border-blue bg-blue"
                                              : "border-gray-4"
                                          }`}
                                        >
                                          <span className={isSelected ? "opacity-100" : "opacity-0"}>
                                            <svg
                                              width="24"
                                              height="24"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <rect
                                                x="4"
                                                y="4.00006"
                                                width="16"
                                                height="16"
                                                rx="4"
                                                fill="#3C50E0"
                                              />
                                              <path
                                                fillRule="evenodd"
                                                clipRule="evenodd"
                                                d="M16.3103 9.25104C16.471 9.41178 16.5612 9.62978 16.5612 9.85707C16.5612 10.0844 16.471 10.3024 16.3103 10.4631L12.0243 14.7491C11.8635 14.9098 11.6455 15.0001 11.4182 15.0001C11.191 15.0001 10.973 14.9098 10.8122 14.7491L8.24062 12.1775C8.08448 12.0158 7.99808 11.7993 8.00003 11.5745C8.00199 11.3498 8.09214 11.1348 8.25107 10.9759C8.41 10.8169 8.62499 10.7268 8.84975 10.7248C9.0745 10.7229 9.29103 10.8093 9.4527 10.9654L11.4182 12.931L15.0982 9.25104C15.2589 9.09034 15.4769 9.00006 15.7042 9.00006C15.9315 9.00006 16.1495 9.09034 16.3103 9.25104Z"
                                                fill="white"
                                              />
                                            </svg>
                                          </span>
                                        </div>
                                      </div>
                                      <span className="text-dark">
                                        {optionName}
                                        {optionPrice > 0 ? (
                                          <span className="text-blue ml-1">(+GHC {optionPrice.toFixed(2)})</span>
                                        ) : hasPricedOption ? (
                                          <span className="text-dark-4 ml-1">(Included)</span>
                                        ) : null}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}

                        {/* Show selected extras summary */}
                        {selectedExtras.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-3">
                            <p className="text-sm text-dark mb-2">Selected Extras:</p>
                            <ul className="list-disc list-inside text-sm text-dark-4">
                              {selectedExtras.map((extra, idx) => (
                                <li key={idx}>
                                  {extra.name} {extra.price > 0 && `(+GHC ${extra.price.toFixed(2)})`}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4.5">
                      <div className="flex items-center rounded-md border border-gray-3">
                        <button
                          aria-label="button for remove product"
                          className="flex items-center justify-center w-12 h-12 ease-out duration-200 hover:text-blue"
                          onClick={() =>
                            quantity > 1 && setQuantity(quantity - 1)
                          }
                        >
                          <svg
                            className="fill-current"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M3.33301 10.0001C3.33301 9.53984 3.7061 9.16675 4.16634 9.16675H15.833C16.2932 9.16675 16.6663 9.53984 16.6663 10.0001C16.6663 10.4603 16.2932 10.8334 15.833 10.8334H4.16634C3.7061 10.8334 3.33301 10.4603 3.33301 10.0001Z"
                              fill=""
                            />
                          </svg>
                        </button>

                        <span className="flex items-center justify-center w-16 h-12 border-x border-gray-4">
                          {quantity}
                        </span>

                        <button
                          onClick={() => {
                            const availableQty = product?.quantityAvailable || 0;
                            // Prevent quantity from exceeding available stock
                            if (quantity < availableQty) {
                              setQuantity(quantity + 1);
                            } else {
                              alert(`Maximum ${availableQty} item(s) available`);
                            }
                          }}
                          aria-label="button for add product"
                          className="flex items-center justify-center w-12 h-12 ease-out duration-200 hover:text-blue"
                        >
                          <svg
                            className="fill-current"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M3.33301 10C3.33301 9.5398 3.7061 9.16671 4.16634 9.16671H15.833C16.2932 9.16671 16.6663 9.5398 16.6663 10C16.6663 10.4603 16.2932 10.8334 15.833 10.8334H4.16634C3.7061 10.8334 3.33301 10.4603 3.33301 10Z"
                              fill=""
                            />
                            <path
                              d="M9.99967 16.6667C9.53944 16.6667 9.16634 16.2936 9.16634 15.8334L9.16634 4.16671C9.16634 3.70647 9.53944 3.33337 9.99967 3.33337C10.4599 3.33337 10.833 3.70647 10.833 4.16671L10.833 15.8334C10.833 16.2936 10.4599 16.6667 9.99967 16.6667Z"
                              fill=""
                            />
                          </svg>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={(menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions()) || (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0)}
                        className={`inline-flex font-medium text-white py-3 px-7 rounded-md ease-out duration-200 ${
                          (menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions()) || (product?.quantityAvailable !== undefined && product.quantityAvailable <= 0)
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-blue hover:bg-blue-dark'
                        }`}
                        title={
                          product?.quantityAvailable !== undefined && product.quantityAvailable <= 0
                            ? 'This item is out of stock'
                            : menuItem?.attributes && menuItem.attributes.length > 0 && !validateRequiredOptions()
                            ? 'Please select all required options'
                            : 'Add to cart'
                        }
                      >
                        {product?.quantityAvailable !== undefined && product.quantityAvailable <= 0 ? 'Out of Stock' : 'Add to Cart'}
                      </button>

                      <Link
                        href="/shop-with-sidebar"
                        className="inline-flex font-medium text-white bg-dark hover:bg-opacity-80 py-3 px-7 rounded-md ease-out duration-200 transition-all"
                        title="Continue ordering more items"
                      >
                        Order More
                      </Link>

                      <a
                        href="#"
                        className="flex items-center justify-center w-12 h-12 rounded-md border border-gray-3 ease-out duration-200 hover:text-white hover:bg-dark hover:border-transparent"
                      >
                        <svg
                          className="fill-current"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M5.62436 4.42423C3.96537 5.18256 2.75 6.98626 2.75 9.13713C2.75 11.3345 3.64922 13.0283 4.93829 14.4798C6.00072 15.6761 7.28684 16.6677 8.54113 17.6346C8.83904 17.8643 9.13515 18.0926 9.42605 18.3219C9.95208 18.7366 10.4213 19.1006 10.8736 19.3649C11.3261 19.6293 11.6904 19.75 12 19.75C12.3096 19.75 12.6739 19.6293 13.1264 19.3649C13.5787 19.1006 14.0479 18.7366 14.574 18.3219C14.8649 18.0926 15.161 17.8643 15.4589 17.6346C16.7132 16.6677 17.9993 15.6761 19.0617 14.4798C20.3508 13.0283 21.25 11.3345 21.25 9.13713C21.25 6.98626 20.0346 5.18256 18.3756 4.42423C16.7639 3.68751 14.5983 3.88261 12.5404 6.02077C12.399 6.16766 12.2039 6.25067 12 6.25067C11.7961 6.25067 11.601 6.16766 11.4596 6.02077C9.40166 3.88261 7.23607 3.68751 5.62436 4.42423ZM12 4.45885C9.68795 2.39027 7.09896 2.1009 5.00076 3.05999C2.78471 4.07296 1.25 6.42506 1.25 9.13713C1.25 11.8027 2.3605 13.8361 3.81672 15.4758C4.98287 16.789 6.41022 17.888 7.67083 18.8586C7.95659 19.0786 8.23378 19.2921 8.49742 19.4999C9.00965 19.9037 9.55954 20.3343 10.1168 20.66C10.6739 20.9855 11.3096 21.25 12 21.25C12.6904 21.25 13.3261 20.9855 13.8832 20.66C14.4405 20.3343 14.9903 19.9037 15.5026 19.4999C15.7662 19.2921 16.0434 19.0786 16.3292 18.8586C17.5898 17.888 19.0171 16.789 20.1833 15.4758C21.6395 13.8361 22.75 11.8027 22.75 9.13713C22.75 6.42506 21.2153 4.07296 18.9992 3.05999C16.901 2.1009 14.3121 2.39027 12 4.45885Z"
                            fill=""
                          />
                        </svg>
                      </a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden bg-gray-2 py-20">
            <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
              {/* <!--== tab header start ==--> */}
              <div className="flex flex-wrap items-center bg-white rounded-[10px] shadow-1 gap-5 xl:gap-12.5 py-4.5 px-4 sm:px-6">
                {tabs.map((item, key) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(item.id)}
                    className={`font-medium lg:text-lg ease-out duration-200 hover:text-blue relative before:h-0.5 before:bg-blue before:absolute before:left-0 before:bottom-0 before:ease-out before:duration-200 hover:before:w-full ${activeTab === item.id
                      ? "text-blue before:w-full"
                      : "text-dark before:w-0"
                      }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
              {/* <!--== tab header end ==--> */}

              {/* <!--== tab content start ==--> */}
              {/* <!-- tab content one start --> */}
              <div>
                <div
                  className={`flex-col sm:flex-row gap-7.5 xl:gap-12.5 mt-12.5 ${activeTab === "tabOne" ? "flex" : "hidden"
                    }`}
                >
                  <div className="max-w-[670px] w-full">
                    <h2 className="font-medium text-2xl text-dark mb-7">
                      Description:
                    </h2>

                    {product.description ? (
                      <div 
                        className="text-dark-4"
                        dangerouslySetInnerHTML={{ __html: product.description }}
                      />
                    ) : (
                      <p className="text-dark-4">
                        No description available for this product.
                      </p>
                    )}
                  </div>
                </div>
              </div>
              {/* <!-- tab content one end --> */}

              {/* <!-- tab content two start --> */}
              <div>
                <div
                  className={`rounded-xl bg-white shadow-1 p-4 sm:p-6 mt-10 ${activeTab === "tabTwo" ? "block" : "hidden"
                    }`}
                >
                  {/* Show product information from API if available */}
                  {product.sku && (
                    <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
                      <div className="max-w-[450px] min-w-[140px] w-full">
                        <p className="text-sm sm:text-base text-dark">SKU</p>
                      </div>
                      <div className="w-full">
                        <p className="text-sm sm:text-base text-dark">
                          {product.sku}
                        </p>
                      </div>
                    </div>
                  )}

                  {(product as any).originalCategory && (
                    <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
                      <div className="max-w-[450px] min-w-[140px] w-full">
                        <p className="text-sm sm:text-base text-dark">Category</p>
                      </div>
                      <div className="w-full">
                        <p className="text-sm sm:text-base text-dark">
                          {(product as any).originalCategory}
                        </p>
                      </div>
                    </div>
                  )}

                  {(product as any).quantityAvailable !== undefined && (
                    <div className="rounded-md even:bg-gray-1 flex py-4 px-4 sm:px-5">
                      <div className="max-w-[450px] min-w-[140px] w-full">
                        <p className="text-sm sm:text-base text-dark">Stock Status</p>
                      </div>
                      <div className="w-full">
                        <p className="text-sm sm:text-base text-dark">
                          {(product as any).quantityAvailable > 0 
                            ? `In Stock (${(product as any).quantityAvailable} available)` 
                            : 'Out of Stock'}
                        </p>
                      </div>
                    </div>
                  )}

                  {(!product.sku && !(product as any).originalCategory && (product as any).quantityAvailable === undefined) && (
                    <div className="text-center py-8">
                      <p className="text-dark-4">No additional information available for this product.</p>
                    </div>
                  )}
                </div>
              </div>
              {/* <!-- tab content two end --> */}

              {/* <!-- tab content three start --> */}
              <div>
                <div
                  className={`flex-col sm:flex-row gap-7.5 xl:gap-12.5 mt-12.5 ${activeTab === "tabThree" ? "flex" : "hidden"
                    }`}
                >
                  <div className="max-w-[570px] w-full">
                    <h2 className="font-medium text-2xl text-dark mb-9">
                      Reviews
                    </h2>

                    <div className="text-center py-12 rounded-xl bg-white shadow-1 p-4 sm:p-6">
                      <p className="text-dark-4">No reviews available yet. Be the first to review this product!</p>
                    </div>
                  </div>

                  <div className="max-w-[550px] w-full">
                    <form>
                      <h2 className="font-medium text-2xl text-dark mb-3.5">
                        Add a Review
                      </h2>

                      <p className="mb-6">
                        Your email address will not be published. Required
                        fields are marked *
                      </p>

                      <div className="flex items-center gap-3 mb-7.5">
                        <span>Your Rating*</span>

                        <div className="flex items-center gap-1">
                          <span className="cursor-pointer text-[#FBB040]">
                            <svg
                              className="fill-current"
                              width="15"
                              height="16"
                              viewBox="0 0 15 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
                                fill=""
                              />
                            </svg>
                          </span>

                          <span className="cursor-pointer text-[#FBB040]">
                            <svg
                              className="fill-current"
                              width="15"
                              height="16"
                              viewBox="0 0 15 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
                                fill=""
                              />
                            </svg>
                          </span>

                          <span className="cursor-pointer text-[#FBB040]">
                            <svg
                              className="fill-current"
                              width="15"
                              height="16"
                              viewBox="0 0 15 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
                                fill=""
                              />
                            </svg>
                          </span>

                          <span className="cursor-pointer text-gray-5">
                            <svg
                              className="fill-current"
                              width="15"
                              height="16"
                              viewBox="0 0 15 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
                                fill=""
                              />
                            </svg>
                          </span>

                          <span className="cursor-pointer text-gray-5">
                            <svg
                              className="fill-current"
                              width="15"
                              height="16"
                              viewBox="0 0 15 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6604 5.90785L9.97461 5.18335L7.85178 0.732874C7.69645 0.422375 7.28224 0.422375 7.12691 0.732874L5.00407 5.20923L0.344191 5.90785C0.0076444 5.9596 -0.121797 6.39947 0.137085 6.63235L3.52844 10.1255L2.72591 15.0158C2.67413 15.3522 3.01068 15.6368 3.32134 15.4298L7.54112 13.1269L11.735 15.4298C12.0198 15.5851 12.3822 15.3263 12.3046 15.0158L11.502 10.1255L14.8934 6.63235C15.1005 6.39947 14.9969 5.9596 14.6604 5.90785Z"
                                fill=""
                              />
                            </svg>
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white shadow-1 p-4 sm:p-6">
                        <div className="mb-5">
                          <label htmlFor="comments" className="block mb-2.5">
                            Comments
                          </label>

                          <textarea
                            name="comments"
                            id="comments"
                            rows={5}
                            placeholder="Your comments"
                            className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                          ></textarea>

                          <span className="flex items-center justify-between mt-2.5">
                            <span className="text-custom-sm text-dark-4">
                              Maximum
                            </span>
                            <span className="text-custom-sm text-dark-4">
                              0/250
                            </span>
                          </span>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-5 sm:gap-7.5 mb-5.5">
                          <div>
                            <label htmlFor="name" className="block mb-2.5">
                              Name
                            </label>

                            <input
                              type="text"
                              name="name"
                              id="name"
                              placeholder="Your name"
                              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                            />
                          </div>

                          <div>
                            <label htmlFor="email" className="block mb-2.5">
                              Email
                            </label>

                            <input
                              type="email"
                              name="email"
                              id="email"
                              placeholder="Your email"
                              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="inline-flex font-medium text-white bg-blue py-3 px-7 rounded-md ease-out duration-200 hover:bg-blue-dark"
                        >
                          Submit Reviews
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              {/* <!-- tab content three end --> */}
              {/* <!--== tab content end ==--> */}
            </div>
          </section>

          {/* Recently Viewed Items removed - showing mock data */}
        </>
      ) : null}
    </>
  );
};

export default ShopDetails;