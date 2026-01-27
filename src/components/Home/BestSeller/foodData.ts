import { Product } from "@/types/product";

// Food items for Customer's Choice - Default items shown when API data is not available
export const foodData: Product[] = [
  {
    title: "Jollof",
    reviews: 45,
    price: 25.00,
    discountedPrice: 25.00,
    id: 1,
    imgs: {
      thumbnails: [
        "/images/categories/main course.jpg",
        "/images/categories/main course.jpg",
      ],
      previews: [
        "/images/categories/main course.jpg",
        "/images/categories/main course.jpg",
      ],
    },
  },
  {
    title: "Fufu",
    reviews: 38,
    price: 20.00,
    discountedPrice: 20.00,
    id: 2,
    imgs: {
      thumbnails: [
        "/images/categories/main course.jpg",
        "/images/categories/main course.jpg",
      ],
      previews: [
        "/images/categories/main course.jpg",
        "/images/categories/main course.jpg",
      ],
    },
  },
  {
    title: "Grilled Tilapia",
    reviews: 42,
    price: 30.00,
    discountedPrice: 30.00,
    id: 3,
    imgs: {
      thumbnails: [
        "/images/categories/grilled.jpg",
        "/images/categories/grilled.jpg",
      ],
      previews: [
        "/images/categories/grilled.jpg",
        "/images/categories/grilled.jpg",
      ],
    },
  },
];

