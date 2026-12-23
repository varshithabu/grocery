import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {ArrowRight, Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR} from '../utils/format';
import ProductImage from '../components/ProductImage';

export default function CartPage() {
  const {
    cart,
    products,
    cartTotals,
    coupons,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    isWishlisted,
    clearCart,
  } = useStore();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    if (!res.ok) {
      setCouponError(res.message);
    } else {
      setCouponError('');
      setCouponInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#EEF3EE] text-[#1B6B44] flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
          Your shopping basket is empty
        </h1>
        <p className="text-sm text-[#58695E] max-w-md mx-auto mb-7">
          Add farm-fresh produce, dairy, bakery loaves, or pantry staples to calculate discounts and apply coupons.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors"
        >
          <span>Start Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const progressPct = Math.min(
    100,
    Math.round((cartTotals.subtotal / cartTotals.freeDeliveryThreshold) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE] mb-8">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1 tabular-nums">
            {cartTotals.itemCount} item{cartTotals.itemCount === 1 ? '' : 's'} in basket
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            Shopping Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-[#7E8C82] hover:text-[#991B1B] transition-colors self-start sm:self-auto"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cart items */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#EEF3EE] border border-[#DCE5DC] rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#145335] mb-2">
              <span>
                {cartTotals.amountToFreeDelivery > 0
                  ? `Add ${formatINR(cartTotals.amountToFreeDelivery)} more for free delivery`
                  : 'Free doorstep delivery unlocked!'}
              </span>
              <span className="tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2 bg-[#D6E1D7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B6B44] transition-all duration-300"
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>

          <div className="space-y-3">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const lineTotal = product.price * item.quantity;
              const lineMrp = product.mrp * item.quantity;
              const saved = isWishlisted(product.id);

              return (
                <div
                  key={item.productId}
                  className="bg-white rounded-xl border border-[#E3E5DE] p-4 flex flex-col sm:flex-row gap-4"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="w-full sm:w-28 h-28 sm:h-24 rounded-lg overflow-hidden shrink-0"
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

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#58695E] mb-0.5">
                          {product.brand} · {product.unit}
                        </p>
                        <Link
                          to={`/product/${product.id}`}
                          className="text-base font-semibold text-[#16241B] hover:text-[#1B6B44] transition-colors"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-bold text-[#16241B] tabular-nums">
                          {formatINR(lineTotal)}
                        </p>
                        {lineMrp > lineTotal && (
                          <p className="text-xs text-[#7E8C82] line-through tabular-nums">
                            {formatINR(lineMrp)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F2EE]">
                      <div className="inline-flex items-center border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E7ECE5] rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E7ECE5] rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="inline-flex items-center gap-1 text-[#58695E] hover:text-[#1B6B44]"
                        >
                          <Heart className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                          {saved ? 'Saved' : 'Save for later'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="inline-flex items-center gap-1 text-[#7E8C82] hover:text-[#991B1B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Coupons & Bill Summary */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          {/* Coupons Card */}
          <div className="bg-white rounded-xl border border-[#E3E5DE] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#16241B]">
              <Tag className="w-4 h-4 text-[#1B6B44]" />
              <h2>Apply Coupon</h2>
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between gap-2 bg-[#EEF3EE] border border-[#CFE0D1] rounded-lg px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-[#145335]">{appliedCoupon.code} applied</p>
                  <p className="text-[#4D5F53]">{appliedCoupon.title}</p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label="Remove applied coupon"
                  className="p-1 text-[#58695E] hover:text-[#991B1B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleApplyCoupon(couponInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    setCouponError('');
                  }}
                  placeholder="Enter code (e.g. FRESH10)"
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] uppercase"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#16241B] text-white hover:bg-[#1B6B44] transition-colors whitespace-nowrap"
                >
                  Apply
                </button>
              </form>
            )}

            {couponError && <p className="text-xs text-[#991B1B] font-medium">{couponError}</p>}

            <div className="space-y-2 pt-2 border-t border-[#F0F1EC]">
              <p className="text-[11px] font-medium text-[#58695E]">Available offers</p>
              {coupons.map((c) => {
                const eligible = cartTotals.subtotal >= c.minOrder;
                return (
                  <div
                    key={c.code}
                    className="flex items-start justify-between gap-2 text-xs py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#16241B] tracking-wide">{c.code}</p>
                      <p className="text-[#58695E] leading-snug">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!eligible}
                      onClick={() => handleApplyCoupon(c.code)}
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 px-2.5 py-1 rounded ${
                        eligible
                          ? 'text-[#145335] bg-[#E5F1EA] hover:bg-[#1B6B44] hover:text-white transition-colors'
                          : 'text-[#9AA59D] bg-[#F2F3F0] cursor-not-allowed'
                      }`}
                    >
                      {appliedCoupon?.code === c.code ? 'Active' : 'Use'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="bg-white rounded-xl border border-[#E3E5DE] p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#16241B]">Bill Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#58695E]">
                <span>MRP Total</span>
                <span className="tabular-nums text-[#16241B]">{formatINR(cartTotals.mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-[#145335]">
                <span>Product Discounts</span>
                <span className="tabular-nums">−{formatINR(cartTotals.productDiscount)}</span>
              </div>
              <div className="flex justify-between text-[#58695E]">
                <span>Basket Subtotal</span>
                <span className="tabular-nums text-[#16241B]">{formatINR(cartTotals.subtotal)}</span>
              </div>
              {cartTotals.couponDiscount > 0 && (
                <div className="flex justify-between text-[#145335]">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatINR(cartTotals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#58695E]">
                <span>Delivery Fee</span>
                <span className="tabular-nums text-[#16241B]">
                  {cartTotals.deliveryFee === 0 ? 'Free' : formatINR(cartTotals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#58695E]">
                <span>Estimated GST (5%)</span>
                <span className="tabular-nums text-[#16241B]">{formatINR(cartTotals.gst)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E3E5DE] text-base font-bold text-[#16241B]">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(cartTotals.total)}</span>
              </div>
            </div>

            {(cartTotals.productDiscount + cartTotals.couponDiscount) > 0 && (
              <p className="text-xs font-medium text-[#145335] bg-[#EEF3EE] rounded-lg px-3 py-2 text-center tabular-nums">
                You are saving {formatINR(cartTotals.productDiscount + cartTotals.couponDiscount)} on this basket
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/shop"
              className="block text-center text-xs font-medium text-[#58695E] hover:text-[#16241B]"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
