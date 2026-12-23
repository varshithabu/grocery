import {useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR, getDiscountPercent} from '../utils/format';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const {products, categories, addToCart, toggleWishlist, isWishlisted} = useStore();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === id);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
          Product not found
        </h1>
        <p className="text-sm text-[#58695E] mb-6">
          This item may have been removed from the catalogue.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.category);
  const discount = getDiscountPercent(product.price, product.mrp);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#58695E] mb-6" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#16241B]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="hover:text-[#16241B]">Shop</Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/shop?category=${category.id}`} className="hover:text-[#16241B]">
              {category.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-[#16241B] font-medium truncate">{product.name}</span>
      </nav>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image gallery column */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#E3E5DE] bg-white">
            <ProductImage
              imageKey={product.imageKey}
              imageUrl={product.imageUrl}
              focus={product.focus}
              zoom={product.zoom}
              alt={product.name}
              className="w-full h-full"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 text-xs text-[#4D5F53]">
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-3">
              <p className="text-[#7B887E] mb-0.5">Origin</p>
              <p className="font-semibold text-[#16241B] truncate">{product.origin}</p>
            </div>
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-3">
              <p className="text-[#7B887E] mb-0.5">Shelf Life</p>
              <p className="font-semibold text-[#16241B] truncate">{product.shelfLife}</p>
            </div>
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-3 col-span-2 sm:col-span-1">
              <p className="text-[#7B887E] mb-0.5">Brand</p>
              <p className="font-semibold text-[#16241B] truncate">{product.brand}</p>
            </div>
          </div>
        </div>

        {/* Sticky Purchase Info column */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E3E5DE] p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#58695E] mb-2">
              <span className="font-medium text-[#145335]">{category?.name ?? product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.unit}</span>
              {product.tag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.tag}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] leading-tight tracking-tight mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-[#16241B] tabular-nums">
                <Star className="w-4 h-4 text-[#C27803]" fill="currentColor" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[#58695E] tabular-nums">
                {product.reviews} customer reviews
              </span>
              <span aria-hidden="true" className="text-[#CBD2CD]">|</span>
              <span
                className={`text-xs font-semibold ${
                  outOfStock
                    ? 'text-[#991B1B]'
                    : product.stock < 10
                    ? 'text-[#B8631B]'
                    : 'text-[#145335]'
                }`}
              >
                {outOfStock
                  ? 'Out of stock'
                  : product.stock < 10
                  ? `Only ${product.stock} left in stock`
                  : 'In stock · Ready to ship'}
              </span>
            </div>
          </div>

          {/* Pricing block */}
          <div className="py-5 border-y border-[#EEF0EC] flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#16241B] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-base text-[#7E8C82] line-through tabular-nums">
                  MRP {formatINR(product.mrp)}
                </span>
                <span className="text-sm font-semibold text-[#145335] tabular-nums">
                  Save {discount}% ({formatINR(product.mrp - product.price)})
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#47594D] leading-relaxed">{product.description}</p>

          {/* Quantity & Actions */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] h-11">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-[#16241B] hover:bg-[#E7ECE5] rounded-l-lg"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-[#16241B] hover:bg-[#E7ECE5] rounded-r-lg"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product.id, qty, true)}
                className="flex-1 min-w-[160px] h-11 px-6 rounded-lg bg-[#1B6B44] hover:bg-[#145335] disabled:bg-[#DCE0DA] disabled:text-[#7E8C82] text-white text-sm font-semibold transition-colors"
              >
                {outOfStock ? 'Out of Stock' : `Add to Cart · ${formatINR(product.price * qty)}`}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors ${
                  wishlisted
                    ? 'border-[#F3C5C5] bg-[#FEF2F2] text-[#B91C1C]'
                    : 'border-[#D4DAD2] text-[#47594D] hover:border-[#1B6B44] hover:text-[#16241B]'
                }`}
              >
                <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {!outOfStock && (
              <button
                type="button"
                onClick={() => {
                  addToCart(product.id, qty, false);
                  navigate('/checkout');
                }}
                className="w-full h-11 rounded-lg border border-[#1B6B44] text-[#145335] hover:bg-[#EEF3EE] text-sm font-semibold transition-colors"
              >
                Buy Now & Proceed to Checkout
              </button>
            )}
          </div>

          {/* Highlights */}
          <div className="pt-2">
            <h2 className="font-sans text-sm font-semibold text-[#16241B] mb-3">Why you’ll like it</h2>
            <ul className="space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 text-sm text-[#47594D]">
                  <Check className="w-4 h-4 text-[#1B6B44] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Delivery notes */}
          <div className="pt-4 border-t border-[#EEF0EC] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#58695E]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#1B6B44] shrink-0" />
              <span>Free delivery on orders above ₹499</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#1B6B44] shrink-0" />
              <span>Express delivery across Bengaluru</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <ShieldCheck className="w-4 h-4 text-[#1B6B44] shrink-0" />
              <span>Cash on Delivery & simulated UPI accepted at checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-20">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16241B]">
              More from {category?.name ?? 'this aisle'}
            </h2>
            <Link
              to={`/shop?category=${product.category}`}
              className="text-sm font-semibold text-[#1B6B44] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
