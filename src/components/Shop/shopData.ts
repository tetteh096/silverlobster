import { Product } from "@/types/product";

// Mock data - Replace with API call
// Example API endpoint: GET ${process.env.NEXT_PUBLIC_API_URL}/api/menu-items
// Expected response format:
// {
//   id: number,
//   title: string,
//   price: number,
//   discountedPrice?: number,
//   image: string,
//   category: string,
//   description?: string
// }

const shopData: Product[] = [
  {
    title: "Grilled Chicken Special",
    reviews: 0,
    price: 24.99,
    discountedPrice: 19.99,
    id: 1,
    imgs: {
      thumbnails: ["/images/categories/chicken.jpg"],
      previews: ["/images/categories/chicken.jpg"],
    },
  },
  {
    title: "Premium Grilled Steak",
    reviews: 0,
    price: 32.99,
    discountedPrice: 27.99,
    id: 2,
    imgs: {
      thumbnails: ["/images/categories/grilled.jpg"],
      previews: ["/images/categories/grilled.jpg"],
    },
  },
  {
    title: "Signature Main Course",
    reviews: 0,
    price: 28.99,
    discountedPrice: 24.99,
    id: 3,
    imgs: {
      thumbnails: ["/images/categories/main course.jpg"],
      previews: ["/images/categories/main course.jpg"],
    },
  },
  {
    title: "Fresh Coffee Delight",
    reviews: 0,
    price: 8.99,
    discountedPrice: 7.99,
    id: 4,
    imgs: {
      thumbnails: ["/images/categories/coffee.jpg"],
      previews: ["/images/categories/coffee.jpg"],
    },
  },
  {
    title: "Refreshing Drinks",
    reviews: 0,
    price: 6.99,
    discountedPrice: 5.99,
    id: 5,
    imgs: {
      thumbnails: ["/images/categories/drinks.jpg"],
      previews: ["/images/categories/drinks.jpg"],
    },
  },
  {
    title: "Grilled Fish Platter",
    reviews: 0,
    price: 26.99,
    discountedPrice: 22.99,
    id: 6,
    imgs: {
      thumbnails: ["/images/categories/grilled.jpg"],
      previews: ["/images/categories/grilled.jpg"],
    },
  },
  {
    title: "Chicken Wings Combo",
    reviews: 0,
    price: 18.99,
    discountedPrice: 16.99,
    id: 7,
    imgs: {
      thumbnails: ["/images/categories/chicken.jpg"],
      previews: ["/images/categories/chicken.jpg"],
    },
  },
  {
    title: "Traditional Main Dish",
    reviews: 0,
    price: 22.99,
    discountedPrice: 19.99,
    id: 8,
    imgs: {
      thumbnails: ["/images/categories/main course.jpg"],
      previews: ["/images/categories/main course.jpg"],
    },
  },
];

export default shopData;
