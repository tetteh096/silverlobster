import { Product } from "@/types/product";

// Food items for Customer's Choice - will be replaced by API data
export const foodData: Product[] = [
  {
    title: "Grilled Chicken Special",
    reviews: 25,
    price: 24.99,
    discountedPrice: 19.99,
    id: 1,
    imgs: {
      thumbnails: [
        "/images/categories/chicken.jpg",
        "/images/categories/chicken.jpg",
      ],
      previews: [
        "/images/categories/chicken.jpg",
        "/images/categories/chicken.jpg",
      ],
    },
  },
  {
    title: "Premium Grilled Steak",
    reviews: 18,
    price: 32.99,
    discountedPrice: 27.99,
    id: 2,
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
  {
    title: "Signature Main Course",
    reviews: 22,
    price: 28.99,
    discountedPrice: 24.99,
    id: 3,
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
];

