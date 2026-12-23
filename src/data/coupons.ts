import {Coupon} from '../types';

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: 'FRESH10',
    title: '10% Off First & Daily Orders',
    description: 'Save 10% up to ₹200 on orders of ₹400 or more.',
    type: 'percent',
    value: 10,
    minOrder: 400,
    maxDiscount: 200,
  },
  {
    code: 'SAVE100',
    title: 'Flat ₹100 Off Pantry Stock-Up',
    description: 'Get ₹100 instant discount on carts above ₹899.',
    type: 'flat',
    value: 100,
    minOrder: 899,
  },
  {
    code: 'BASKET20',
    title: '20% Off Mega Basket',
    description: 'Enjoy 20% off up to ₹350 on orders above ₹1,499.',
    type: 'percent',
    value: 20,
    minOrder: 1499,
    maxDiscount: 350,
  },
  {
    code: 'FREEDEL',
    title: 'Free Express Delivery',
    description: 'Waive the ₹40 delivery fee on any order above ₹199.',
    type: 'free_delivery',
    value: 40,
    minOrder: 199,
  },
];
