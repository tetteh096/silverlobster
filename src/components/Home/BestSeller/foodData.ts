import { Product } from "@/types/product";

// Food items for Customer's Choice - Default items shown when API data is not available
// Unrated fallback products with specific images
export const foodData: Product[] = [
  {
    title: "BEANS",
    reviews: 0,
    price: 0.00,
    discountedPrice: 0.00,
    id: 1,
    imgs: {
      thumbnails: [
        "/images/products/beans.jpg",
        "/images/products/beans.jpg",
      ],
      previews: [
        "/images/products/beans.jpg",
        "/images/products/beans.jpg",
      ],
    },
  },
  {
    title: "BANKU",
    reviews: 0,
    price: 0.00,
    discountedPrice: 0.00,
    id: 2,
    imgs: {
      thumbnails: [
        "/images/products/banku.webp",
        "/images/products/banku.webp",
      ],
      previews: [
        "/images/products/banku.webp",
        "/images/products/banku.webp",
      ],
    },
  },
  {
    title: "WAAKYE",
    reviews: 0,
    price: 0.00,
    discountedPrice: 0.00,
    id: 3,
    imgs: {
      thumbnails: [
        "/images/products/waakye.jpg",
        "/images/products/waakye.jpg",
      ],
      previews: [
        "/images/products/waakye.jpg",
        "/images/products/waakye.jpg",
      ],
    },
  },
];

