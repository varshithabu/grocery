import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Package,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {
  ORDER_STATUS_SEQUENCE,
  formatDateTime,
  formatINR,
  getNextStatus,
  getStatusStyle,
} from '../utils/format';
import ProductImage from '../components/ProductImage';

export default function OrdersPage() {
  const {orders, currentUser, updateOrderStatus, cancelOrder, reorder} = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');

  const visibleOrders = useMemo(() => {
    const base =
      currentUser && currentUser.role === 'customer'
        ? orders.filter((o) => o.userId === currentUser.id || o.userId === 'guest')
        : orders;

    return base.filter((o) => {
      if (filter === 'active') return o.status !== 'Delivered' && o.status !== 'Cancelled';
      if (filter === 'delivered') return o.status === 'Delivered';
      return true;
    });
  }, [orders, currentUser, filter]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE] mb-7">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1">
            Order history & simulated live tracking
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            Your Orders
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EEF0EB] rounded-lg self-start sm:self-auto">
          {[
            {id: 'all', label: 'All Orders'},
            {id: 'active', label: 'In Progress'},
            {id: 'delivered', label: 'Delivered'},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#145335] shadow-xs'
                  : 'text-[#58695E] hover:text-[#16241B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E3E5DE] p-12 text-center">
          <Package className="w-10 h-10 text-[#1B6B44] mx-auto mb-3 opacity-80" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#16241B] mb-2">
            No orders found
          </h2>
          <p className="text-sm text-[#58695E] mb-6">
            Orders you place during checkout will appear here with real-time simulated delivery steps.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-5 py-2.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold hover:bg-[#145335]"
          >
            Browse Groceries
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const expanded = expandedId === order.id || order === visibleOrders[0] && expandedId === null;
            const style = getStatusStyle(order.status);
            const currentIdx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
            const nextStatus = getNextStatus(order.status);
            const canCancel = order.status === 'Order Placed' || order.status === 'Confirmed';

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-[#E3E5DE] overflow-hidden"
              >
                {/* Order Summary Row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? '__none__' : order.id)}
                  className="w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-[#FAF9F6] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-semibold text-[#16241B] tabular-nums">{order.id}</span>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border ${style.bg} ${style.text} ${style.border}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#58695E]">
                      {formatDateTime(order.createdAt)} · {order.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                      {order.paymentMethod === 'UPI' ? 'Simulated UPI' : 'Cash on Delivery'}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-base font-bold text-[#16241B] tabular-nums">
                      {formatINR(order.total)}
                    </span>
                    {expanded ? (
                      <ChevronUp className="w-4 h-4 text-[#58695E]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#58695E]" />
                    )}
                  </div>
                </button>

                {/* Expanded Tracking & Receipt */}
                {expanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-[#F0F1EC] space-y-6">
                    {/* Simulated Tracking Stepper */}
                    {order.status !== 'Cancelled' ? (
                      <div className="bg-[#FAF8F4] border border-[#E6E8E2] rounded-xl p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#16241B]">
                            <Truck className="w-4 h-4 text-[#1B6B44]" />
                            <span>Simulated Order Tracking</span>
                          </div>
                          {nextStatus && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(order.id, nextStatus)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#E5F1EA] text-[#145335] hover:bg-[#1B6B44] hover:text-white transition-colors"
                            >
                              Advance to “{nextStatus}”
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                          {ORDER_STATUS_SEQUENCE.map((step, idx) => {
                            const reached = currentIdx >= idx;
                            const isCurrent = currentIdx === idx;
                            const log = [...order.timeline].reverse().find((t) => t.status === step);
                            return (
                              <div key={step} className="flex sm:flex-col items-start gap-2.5">
                                <div
                                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border text-xs font-semibold ${
                                    reached
                                      ? 'bg-[#1B6B44] border-[#1B6B44] text-white'
                                      : 'bg-white border-[#CBD2CD] text-[#8B978E]'
                                  }`}
                                >
                                  {reached ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                                </div>
                                <div className="min-w-0">
                                  <p
                                    className={`text-xs font-semibold ${
                                      isCurrent
                                        ? 'text-[#145335]'
                                        : reached
                                        ? 'text-[#16241B]'
                                        : 'text-[#8B978E]'
                                    }`}
                                  >
                                    {step}
                                  </p>
                                  {log && (
                                    <p className="text-[11px] text-[#58695E] leading-snug mt-0.5">
                                      {log.note}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex items-center gap-2.5 text-sm text-[#991B1B]">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>This order was cancelled. Any simulated UPI payment has been marked as refunded.</span>
                      </div>
                    )}

                    {/* Items List */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-7 space-y-2.5">
                        <h3 className="text-xs font-semibold text-[#58695E]">Ordered Items</h3>
                        {order.items.map((item) => (
                          <div
                            key={`${order.id}-${item.productId}`}
                            className="flex items-center gap-3 py-2 border-b border-[#F2F3EE] last:border-0"
                          >
                            <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                              <ProductImage
                                imageKey={item.imageKey}
                                imageUrl={item.imageUrl}
                                focus={item.focus}
                                zoom={item.zoom}
                                alt={item.name}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[#16241B] truncate">{item.name}</p>
                              <p className="text-xs text-[#58695E] tabular-nums">
                                {item.quantity} × {formatINR(item.price)} · {item.unit}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-[#16241B] tabular-nums">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-5 bg-[#FAF8F4] rounded-xl p-4 text-xs space-y-2">
                        <h3 className="font-semibold text-[#16241B] mb-1">Delivery & Payment</h3>
                        <p className="text-[#47594D] leading-relaxed">
                          <span className="font-medium text-[#16241B]">{order.address.fullName}</span>
                          <br />
                          {order.address.street}, {order.address.city}, {order.address.state} — {order.address.pincode}
                          <br />
                          {order.address.phone}
                        </p>
                        <p className="text-[#58695E]">Slot: {order.deliverySlot}</p>
                        <p className="text-[#58695E]">Status: {order.paymentStatus}</p>

                        <div className="pt-2 border-t border-[#E3E5DE] space-y-1">
                          <div className="flex justify-between">
                            <span className="text-[#58695E]">Subtotal</span>
                            <span className="tabular-nums">{formatINR(order.subtotal)}</span>
                          </div>
                          {order.couponDiscount > 0 && (
                            <div className="flex justify-between text-[#145335]">
                              <span>Coupon Discount</span>
                              <span className="tabular-nums">−{formatINR(order.couponDiscount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-[#58695E]">Delivery</span>
                            <span className="tabular-nums">
                              {order.deliveryFee === 0 ? 'Free' : formatINR(order.deliveryFee)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#58695E]">GST (5%)</span>
                            <span className="tabular-nums">{formatINR(order.gst)}</span>
                          </div>
                          <div className="flex justify-between pt-1.5 border-t border-[#E3E5DE] font-bold text-[#16241B] text-sm">
                            <span>Total</span>
                            <span className="tabular-nums">{formatINR(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#F0F1EC]">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => cancelOrder(order.id)}
                          className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#F0C8C8] text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                        >
                          Cancel Order
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => reorder(order.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1B6B44] text-white hover:bg-[#145335] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reorder Items
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
