import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {Address, Order, PaymentMethod} from '../types';
import {formatINR, generateId} from '../utils/format';

const DELIVERY_SLOTS = [
  'Express · 30–45 mins',
  'Morning · 7:00 AM – 9:00 AM',
  'Midday · 12:00 PM – 2:00 PM',
  'Evening · 5:00 PM – 8:00 PM',
];

export default function CheckoutPage() {
  const {cart, products, cartTotals, appliedCoupon, currentUser, placeOrder, addAddress} = useStore();
  const navigate = useNavigate();

  const savedAddresses = currentUser?.addresses ?? [];
  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr ? defaultAddr.id : 'new'
  );
  const [formAddr, setFormAddr] = useState<Omit<Address, 'id'>>({
    label: 'Home',
    fullName: currentUser?.name ?? '',
    phone: currentUser?.phone ?? '',
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: savedAddresses.length === 0,
  });
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiId, setUpiId] = useState('ananya@okhdfcbank');
  const [upiProcessing, setUpiProcessing] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white rounded-2xl border border-[#E3E5DE] p-7 sm:p-10 text-center animate-fade-up">
          <div className="w-14 h-14 rounded-full bg-[#E5F1EA] text-[#1B6B44] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-xs font-semibold text-[#145335] mb-1">Order Confirmed (Simulated)</p>
          <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
            Thank you, {confirmedOrder.customerName.split(' ')[0]}!
          </h1>
          <p className="text-sm text-[#58695E] mb-6">
            Your order <span className="font-semibold text-[#16241B] tabular-nums">{confirmedOrder.id}</span> has been placed and saved to your order history.
          </p>

          <div className="bg-[#FAF8F4] border border-[#E3E5DE] rounded-xl p-5 text-left space-y-2.5 text-sm mb-7">
            <div className="flex justify-between">
              <span className="text-[#58695E]">Delivery Slot</span>
              <span className="font-medium text-[#16241B]">{confirmedOrder.deliverySlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#58695E]">Payment Method</span>
              <span className="font-medium text-[#16241B]">
                {confirmedOrder.paymentMethod === 'UPI'
                  ? `Simulated UPI (${confirmedOrder.upiId})`
                  : 'Cash on Delivery'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#58695E]">Payment Status</span>
              <span className="font-medium text-[#145335]">{confirmedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#58695E]">Delivering To</span>
              <span className="font-medium text-[#16241B] text-right max-w-[260px]">
                {confirmedOrder.address.street}, {confirmedOrder.address.city} - {confirmedOrder.address.pincode}
              </span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-[#E3E5DE] font-bold text-[#16241B]">
              <span>Total Amount</span>
              <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors"
            >
              Track Your Order
            </button>
            <Link
              to="/shop"
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg border border-[#D4DAD2] text-[#16241B] hover:bg-[#F2F5F0] text-sm font-semibold transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
          Nothing to check out
        </h1>
        <p className="text-sm text-[#58695E] mb-6">Your basket is empty right now.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold"
        >
          Browse Groceries
        </Link>
      </div>
    );
  }

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    let addressToUse: Address;
    if (selectedAddressId !== 'new' && savedAddresses.length > 0) {
      const found = savedAddresses.find((a) => a.id === selectedAddressId);
      if (!found) {
        setFormError('Please select a delivery address.');
        return;
      }
      addressToUse = found;
    } else {
      if (
        !formAddr.fullName.trim() ||
        !formAddr.phone.trim() ||
        !formAddr.street.trim() ||
        !formAddr.city.trim() ||
        !formAddr.pincode.trim()
      ) {
        setFormError('Please fill in all required delivery address fields.');
        return;
      }
      if (!/^\d{6}$/.test(formAddr.pincode.trim())) {
        setFormError('Please enter a valid 6-digit Indian pincode.');
        return;
      }
      addressToUse = {...formAddr, id: generateId('addr'), pincode: formAddr.pincode.trim()};
      if (currentUser) {
        addAddress(formAddr);
      }
    }

    if (paymentMethod === 'UPI') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setFormError('Please enter a valid simulated UPI ID (for example: name@okhdfcbank).');
        return;
      }
      setUpiProcessing(true);
      window.setTimeout(() => {
        const order = placeOrder({
          address: addressToUse,
          deliverySlot,
          paymentMethod: 'UPI',
          upiId: upiId.trim(),
        });
        setUpiProcessing(false);
        if (order) setConfirmedOrder(order);
      }, 900);
      return;
    }

    const order = placeOrder({
      address: addressToUse,
      deliverySlot,
      paymentMethod: 'COD',
    });
    if (order) setConfirmedOrder(order);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#58695E] hover:text-[#16241B] mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Cart
      </Link>

      <div className="pb-6 border-b border-[#E3E5DE] mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
          Checkout
        </h1>
        <p className="text-xs text-[#58695E] mt-1 inline-flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-[#B8631B]" />
          Simulated demo checkout: no real money is charged and orders are stored locally in your browser.
        </p>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Address, Slot, Payment */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Delivery Address */}
          <section className="bg-white rounded-xl border border-[#E3E5DE] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1B6B44]" />
                <h2 className="text-base font-semibold text-[#16241B]">1. Delivery Address</h2>
              </div>
              {!currentUser && (
                <Link to="/auth?redirect=/checkout" className="text-xs font-semibold text-[#1B6B44] hover:underline">
                  Sign in for saved addresses
                </Link>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-[#1B6B44] bg-[#F2F7F3]'
                        : 'border-[#E0E4DD] hover:border-[#B6C4B9]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#16241B]">{addr.label}</span>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-[#1B6B44]"
                      />
                    </div>
                    <p className="text-xs font-medium text-[#16241B]">{addr.fullName}</p>
                    <p className="text-xs text-[#58695E] leading-snug mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs text-[#58695E] tabular-nums mt-0.5">{addr.phone}</p>
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedAddressId('new')}
                  className={`rounded-xl border border-dashed p-3.5 text-sm font-semibold transition-colors ${
                    selectedAddressId === 'new'
                      ? 'border-[#1B6B44] bg-[#F2F7F3] text-[#145335]'
                      : 'border-[#CFD5CD] text-[#58695E] hover:border-[#1B6B44]'
                  }`}
                >
                  + Deliver to a New Address
                </button>
              </div>
            )}

            {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={formAddr.fullName}
                    onChange={(e) => setFormAddr({...formAddr, fullName: e.target.value})}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={formAddr.phone}
                    onChange={(e) => setFormAddr({...formAddr, phone: e.target.value})}
                    placeholder="+91 98450 00000"
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Street Address / Apartment *</label>
                  <input
                    type="text"
                    value={formAddr.street}
                    onChange={(e) => setFormAddr({...formAddr, street: e.target.value})}
                    placeholder="Flat / House No., Building, Road, Locality"
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">City *</label>
                  <input
                    type="text"
                    value={formAddr.city}
                    onChange={(e) => setFormAddr({...formAddr, city: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">State</label>
                  <input
                    type="text"
                    value={formAddr.state}
                    onChange={(e) => setFormAddr({...formAddr, state: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">6-Digit Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={formAddr.pincode}
                    onChange={(e) => setFormAddr({...formAddr, pincode: e.target.value.replace(/\D/g, '')})}
                    placeholder="560038"
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Address Label</label>
                  <select
                    value={formAddr.label}
                    onChange={(e) => setFormAddr({...formAddr, label: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  >
                    <option>Home</option>
                    <option>Work</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
            )}
          </section>

          {/* 2. Delivery Slot */}
          <section className="bg-white rounded-xl border border-[#E3E5DE] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#16241B]">2. Choose Delivery Slot</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DELIVERY_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setDeliverySlot(slot)}
                  className={`px-4 py-3 text-left text-sm rounded-xl border font-medium transition-colors ${
                    deliverySlot === slot
                      ? 'border-[#1B6B44] bg-[#F2F7F3] text-[#145335]'
                      : 'border-[#E0E4DD] text-[#47594D] hover:border-[#B6C4B9]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="bg-white rounded-xl border border-[#E3E5DE] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#16241B]">3. Payment Method (Simulated)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-[#1B6B44] bg-[#F2F7F3]'
                    : 'border-[#E0E4DD] hover:border-[#B6C4B9]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#16241B] mb-1">
                  <Banknote className="w-4 h-4 text-[#1B6B44]" />
                  Cash on Delivery (COD)
                </div>
                <p className="text-xs text-[#58695E]">Pay cash or scan at your doorstep upon delivery.</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'UPI'
                    ? 'border-[#1B6B44] bg-[#F2F7F3]'
                    : 'border-[#E0E4DD] hover:border-[#B6C4B9]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#16241B] mb-1">
                  <Smartphone className="w-4 h-4 text-[#1B6B44]" />
                  Simulated UPI Payment
                </div>
                <p className="text-xs text-[#58695E]">Demo UPI flow (no real bank transaction).</p>
              </button>
            </div>

            {paymentMethod === 'UPI' && (
              <div className="mt-2 p-4 rounded-xl bg-[#FAF8F4] border border-[#E3E5DE] flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                {/* Crisp simulated SVG QR graphic */}
                <div className="bg-white p-2.5 rounded-lg border border-[#DDE1DA] shrink-0">
                  <svg
                    width="88"
                    height="88"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-label="Simulated UPI QR Code"
                  >
                    <rect x="2" y="2" width="7" height="7" stroke="#16241B" strokeWidth="1.6" />
                    <rect x="4" y="4" width="3" height="3" fill="#16241B" />
                    <rect x="15" y="2" width="7" height="7" stroke="#16241B" strokeWidth="1.6" />
                    <rect x="17" y="4" width="3" height="3" fill="#16241B" />
                    <rect x="2" y="15" width="7" height="7" stroke="#16241B" strokeWidth="1.6" />
                    <rect x="4" y="17" width="3" height="3" fill="#16241B" />
                    <rect x="11" y="2" width="2" height="2" fill="#1B6B44" />
                    <rect x="11" y="6" width="2" height="3" fill="#16241B" />
                    <rect x="2" y="11" width="3" height="2" fill="#16241B" />
                    <rect x="7" y="11" width="3" height="2" fill="#1B6B44" />
                    <rect x="12" y="12" width="3" height="3" fill="#16241B" />
                    <rect x="17" y="11" width="5" height="2" fill="#16241B" />
                    <rect x="15" y="15" width="2" height="4" fill="#16241B" />
                    <rect x="19" y="15" width="3" height="3" fill="#1B6B44" />
                    <rect x="11" y="18" width="2" height="4" fill="#16241B" />
                    <rect x="16" y="20" width="6" height="2" fill="#16241B" />
                  </svg>
                </div>
                <div className="flex-1 w-full space-y-2.5">
                  <label className="block text-xs font-medium text-[#47594D]">
                    Enter Demo UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okhdfcbank"
                    className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-white"
                  />
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {['ananya@okhdfcbank', 'demo@ybl', 'fresh@okicici'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUpiId(preset)}
                        className="px-2 py-1 rounded bg-[#EEF3EE] text-[#145335] font-medium hover:bg-[#DCE8DD]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {formError && <p className="text-xs font-medium text-[#991B1B]">{formError}</p>}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4 bg-white rounded-xl border border-[#E3E5DE] p-5 space-y-4 lg:sticky lg:top-28">
          <h2 className="text-base font-semibold text-[#16241B]">Order Summary</h2>
          <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="flex justify-between gap-3 text-xs">
                  <span className="text-[#47594D] truncate">
                    {item.quantity} × {p.name}
                  </span>
                  <span className="font-semibold text-[#16241B] tabular-nums shrink-0">
                    {formatINR(p.price * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#EEF0EC] text-sm">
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
            <div className="flex justify-between pt-3 border-t border-[#E3E5DE] text-base font-bold text-[#16241B]">
              <span>Amount Payable</span>
              <span className="tabular-nums">{formatINR(cartTotals.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={upiProcessing}
            className="w-full py-3 rounded-lg bg-[#1B6B44] hover:bg-[#145335] disabled:bg-[#7A9C8B] text-white text-sm font-semibold transition-colors"
          >
            {upiProcessing
              ? 'Verifying Simulated UPI...'
              : paymentMethod === 'UPI'
              ? `Simulate UPI Pay · ${formatINR(cartTotals.total)}`
              : `Place COD Order · ${formatINR(cartTotals.total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
