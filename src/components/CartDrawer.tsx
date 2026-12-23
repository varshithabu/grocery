import {useEffect} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {ArrowRight, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR} from '../utils/format';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    appliedCoupon,
  } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((cartTotals.subtotal / cartTotals.freeDeliveryThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#16241B]/40 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F4] h-full flex flex-col shadow-2xl animate-drawer-in">
        <div className="px-5 py-4 bg-white border-b border-[#E3E5DE] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#16241B]">Your Basket</h2>
            <p className="text-xs text-[#58695E] tabular-nums">
              {cartTotals.itemCount} item{cartTotals.itemCount === 1 ? '' : 's'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#58695E] hover:bg-[#F1F3EE] hover:text-[#16241B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery meter */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#EEF3EE] border-b border-[#DFE6DF]">
            <p className="text-xs font-medium text-[#145335] mb-1.5">
              {cartTotals.amountToFreeDelivery > 0
                ? `Add ${formatINR(cartTotals.amountToFreeDelivery)} more to unlock free delivery`
                : 'You unlocked free doorstep delivery'}
            </p>
            <div className="h-1.5 w-full bg-[#D7E2D9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B6B44] transition-all duration-300"
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-full bg-[#EEF3EE] flex items-center justify-center text-[#1B6B44] mb-4">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.7} />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#16241B] mb-1">
                Your basket is empty
              </h3>
              <p className="text-sm text-[#58695E] max-w-xs mb-6">
                Explore fresh seasonal fruits, vegetables, dairy, and pantry essentials picked daily.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1B6B44] text-white hover:bg-[#145335] transition-colors"
              >
                Browse Groceries
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <div
                  key={item.productId}
                  className="flex gap-3 bg-white p-3 rounded-xl border border-[#E3E5DE]"
                >
                  <Link
                    to={`/product/${product.id}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-16 rounded-lg overflow-hidden shrink-0"
                  >
                    <ProductImage
                      imageKey={product.imageKey}
                      imageUrl={product.imageUrl}
                      focus={product.focus}
                      zoom={product.zoom}
                      alt={product.name}
                      className="w-full h-full"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${product.id}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-semibold text-[#16241B] hover:text-[#1B6B44] line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#8B978E] hover:text-[#991B1B] p-0.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#58695E] mb-2">{product.unit}</p>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#D8DCD5] rounded-lg bg-[#FAF8F4]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#16241B] hover:bg-[#E8ECE6] rounded-l-lg"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#16241B] hover:bg-[#E8ECE6] rounded-r-lg"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[#16241B] tabular-nums">
                          {formatINR(product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer totals */}
        {cart.length > 0 && (
          <div className="bg-white border-t border-[#E3E5DE] p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#58695E]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#16241B]">{formatINR(cartTotals.subtotal)}</span>
              </div>
              {cartTotals.couponDiscount > 0 && (
                <div className="flex justify-between text-[#145335]">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatINR(cartTotals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#58695E]">
                <span>Delivery</span>
                <span className="tabular-nums text-[#16241B]">
                  {cartTotals.deliveryFee === 0 ? 'Free' : formatINR(cartTotals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#58695E]">
                <span>GST (5%)</span>
                <span className="tabular-nums text-[#16241B]">{formatINR(cartTotals.gst)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EEF0EC] text-base font-bold text-[#16241B]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(cartTotals.total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
                className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-[#D4DAD2] text-[#16241B] hover:bg-[#F2F5F0] transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#1B6B44] text-white hover:bg-[#145335] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
