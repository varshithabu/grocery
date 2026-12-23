import {useState} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
  Leaf,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export default function Navbar() {
  const {cartTotals, wishlist, currentUser, setIsCartOpen} = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showPromo, setShowPromo] = useState(true);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const navLinks = [
    {to: '/', label: 'Home', end: true},
    {to: '/shop', label: 'Shop'},
    {to: '/orders', label: 'Orders'},
    {to: '/wishlist', label: 'Wishlist'},
    {to: '/admin', label: 'Admin'},
  ];

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Slim dismissible promo bar (<= 34px) */}
      {showPromo && (
        <div className="bg-[#145335] text-[#F5F7F2] text-xs h-8 flex items-center justify-center px-8 relative">
          <p className="truncate text-center">
            Free delivery above ₹499 · Use code <span className="font-semibold tracking-wide">FRESH10</span> for 10% off your basket
          </p>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            aria-label="Dismiss promotion banner"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#DCE7DF] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Top Bar */}
      <header className="bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E3E5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-[#145335] whitespace-nowrap shrink-0"
          >
            <Leaf className="w-5 h-5 text-[#1B6B44]" strokeWidth={2} />
            <span>FreshBasket</span>
          </Link>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#47594D]" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({isActive}) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#145335] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#1B6B44] after:rounded-full'
                      : 'hover:text-[#16241B]'
                  }`
                }
              >
                {link.label}
                {link.to === '/wishlist' && wishlist.length > 0 && (
                  <span className="ml-1 text-[11px] text-[#58695E] tabular-nums">
                    ({wishlist.length})
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search groceries"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#3D4E42] hover:bg-[#ECEEE8] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.8} />
            </button>

            <Link
              to={currentUser ? '/profile' : '/auth'}
              aria-label={currentUser ? 'Open profile' : 'Sign in'}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-medium text-[#3D4E42] hover:bg-[#ECEEE8] transition-colors whitespace-nowrap shrink-0"
            >
              <UserIcon className="w-[18px] h-[18px]" strokeWidth={1.8} />
              <span className="max-w-[96px] truncate">
                {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold hover:bg-[#145335] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={2} />
              <span className="tabular-nums">{cartTotals.itemCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#3D4E42] hover:bg-[#ECEEE8] transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E3E5DE] bg-white">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-2">
              <Search className="w-4 h-4 text-[#58695E] shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mangoes, A2 milk, sourdough, basmati rice..."
                className="flex-1 bg-transparent text-sm text-[#16241B] placeholder:text-[#7E8C82] focus:outline-none py-1"
              />
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-[#1B6B44] text-white rounded-lg hover:bg-[#145335] transition-colors whitespace-nowrap"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#58695E] hover:text-[#16241B]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-[#E3E5DE] bg-[#FAF8F4] px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={({isActive}) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-[#E5F1EA] text-[#145335] font-semibold'
                      : 'text-[#3D4E42] hover:bg-[#ECEEE8]'
                  }`
                }
              >
                <span>{link.label}</span>
                {link.to === '/wishlist' && wishlist.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#58695E] tabular-nums">
                    <Heart className="w-3.5 h-3.5" />
                    {wishlist.length}
                  </span>
                )}
              </NavLink>
            ))}
            <Link
              to={currentUser ? '/profile' : '/auth'}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#3D4E42] hover:bg-[#ECEEE8]"
            >
              <UserIcon className="w-4 h-4" />
              <span>{currentUser ? `${currentUser.name} (Profile)` : 'Sign In / Create Account'}</span>
            </Link>
          </div>
        )}
      </header>
    </div>
  );
}
