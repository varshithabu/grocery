import {User} from '../types';

export const DEMO_CUSTOMER: User = {
  id: 'usr-customer-1',
  name: 'Ananya Sharma',
  email: 'ananya@freshbasket.in',
  password: 'password123',
  phone: '+91 98450 21432',
  role: 'customer',
  joinedAt: '2026-06-14T09:30:00.000Z',
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      fullName: 'Ananya Sharma',
      phone: '+91 98450 21432',
      street: '42, 12th Main Road, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Studio',
      fullName: 'Ananya Sharma',
      phone: '+91 98450 21432',
      street: '18, Lavelle Road, 2nd Floor',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      isDefault: false,
    },
  ],
};

export const DEMO_ADMIN: User = {
  id: 'usr-admin-1',
  name: 'Rohan Kulkarni',
  email: 'admin@freshbasket.in',
  password: 'admin123',
  phone: '+91 99001 44510',
  role: 'admin',
  joinedAt: '2025-11-01T08:00:00.000Z',
  addresses: [
    {
      id: 'addr-admin-1',
      label: 'Store HQ',
      fullName: 'Rohan Kulkarni',
      phone: '+91 99001 44510',
      street: '7, FreshBasket Fulfillment Hub, Koramangala',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560034',
      isDefault: true,
    },
  ],
};

export const SEED_USERS: User[] = [DEMO_CUSTOMER, DEMO_ADMIN];
