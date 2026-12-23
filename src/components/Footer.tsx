import {Link} from 'react-router-dom';
import {Leaf} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export default function Footer() {
  const {categories} = useStore();

  return (
    <footer className="bg-[#13261B] text-[#DCE5DE] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-white mb-3"
            >
              <Leaf className="w-5 h-5 text-[#7AC59B]" />
              <span>FreshBasket</span>
            </Link>
            <p className="text-sm text-[#B7C7BC] leading-relaxed max-w-xs">
              Farm-picked fruits, daily vegetables, A2 dairy, and wholesome pantry staples delivered cleanly across Bengaluru.
            </p>
            <p className="text-xs text-[#9BB0A1] mt-4">
              Demo Mode: Authentication, orders, and UPI payments are simulated locally in your browser via LocalStorage.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Categories</h3>
            <ul className="space-y-2.5 text-sm text-[#B7C7BC]">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Account & Orders</h3>
            <ul className="space-y-2.5 text-sm text-[#B7C7BC]">
              <li><Link to="/shop" className="hover:text-white transition-colors">Full Catalogue</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Order Tracking</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Customer Profile</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* Store Details */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Delivery & Support</h3>
            <div className="space-y-2.5 text-sm text-[#B7C7BC]">
              <p>Daily Delivery · 7:00 AM – 9:00 PM</p>
              <p>Express Slot · 30 to 45 minutes</p>
              <p>Free delivery on orders above ₹499</p>
              <p className="pt-2 text-white font-medium">care@freshbasket.in</p>
              <p className="tabular-nums">+91 80 4123 8900</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BB0A1]">
          <p>© {new Date().getFullYear()} FreshBasket Grocery Storefront. Static demo build.</p>
          <p>Prices listed in Indian Rupees (₹) · LocalStorage Persistence</p>
        </div>
      </div>
    </footer>
  );
}
