import { MenuItem } from '@/types';

export const menuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Jollof Rice with Chicken',
    description: 'Our signature Ghanaian jollof rice served with grilled chicken, fresh salad, and spicy pepper sauce.',
    price: 45.00,
    image: '/images/menu-1.png',
    category: 'main',
    badge: 'Popular',
  },
  {
    id: '2',
    name: 'Banku with Tilapia',
    description: 'Traditional fermented corn dough served with grilled tilapia fish and hot pepper sauce.',
    price: 55.00,
    image: '/images/menu-2.png',
    category: 'main',
  },
  {
    id: '3',
    name: 'Waakye with Wele',
    description: 'Rice and beans cooked in millet leaves, served with cow skin, shito, and spaghetti.',
    price: 35.00,
    image: '/images/menu-3.png',
    category: 'main',
  },
  {
    id: '4',
    name: 'Fufu with Light Soup',
    description: 'Pounded cassava and plantain served with traditional light soup with goat meat.',
    price: 50.00,
    image: '/images/menu-4.png',
    category: 'main',
    badge: 'Chef Special',
  },
  {
    id: '5',
    name: 'Kelewele with Groundnuts',
    description: 'Spicy fried plantain cubes seasoned with ginger and pepper, served with roasted groundnuts.',
    price: 20.00,
    image: '/images/menu-5.png',
    category: 'sides',
  },
  {
    id: '6',
    name: 'Red Red with Fried Fish',
    description: 'Black-eyed peas stew cooked in red palm oil, served with ripe plantain and fried fish.',
    price: 40.00,
    image: '/images/menu-6.png',
    category: 'main',
  },
];

export const getCurrency = () => 'GH₵';

