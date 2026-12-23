import {Link} from 'react-router-dom';
import {Heart, Minus, Plus, Star} from 'lucide-react';
import {Product} from '../types';
import {useStore} from '../context/StoreContext';
import {formatINR, getDiscountPercent} from '../utils/format';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({product}: ProductCardProps) {
  const {categories, cart, addToCart, updateCartQuantity, toggleWishlist, isWishlisted} = useStore();
  const cartItem = cart.find((item) => item.productId === product.id);
  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.mrp);
  const categoryName = categories.find((c) => c.id === product.category)?.name ?? product.category;
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock < 10;

  return (
    <article className="group flex flex-col h-full bg-white rounded-xl border border-[#E3E5DE] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(22,36,27,0.18)]">
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F3EE]">
        <Link to={`/product/${product.id}`} className="block w-full h-full" aria-label={product.name}>
          <ProductImage
            imageKey={product.imageKey}
            imageUrl={product.imageUrl}
            focus={product.focus}
            zoom={product.zoom}
            alt={product.name}
            className="w-full h-full"
          />
        </Link>

        {/* Subtle single corner text tag if discounted or seasonal */}
        {discount >= 15 && !outOfStock && (
          <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-semibold tracking-wide bg-white/95 text-[#145335] rounded-md shadow-xs tabular-nums">
            {discount}% off
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] rounded-md">
            Out of stock
          </span>
        )}

        {/* Wishlist toggle button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-xs ${
            wishlisted
              ? 'bg-white text-[#B91C1C]'
              : 'bg-white/92 text-[#58695E] hover:text-[#16241B] hover:bg-white'
          }`}
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.8} />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-col flex-1 p-4">
        {/* Clean unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#58695E] mb-1.5">
          <span className="truncate">
            {categoryName} <span aria-hidden="true">·</span> {product.unit}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums font-medium text-[#16241B]">
            <Star className="w-3.5 h-3.5 text-[#C27803]" fill="currentColor" strokeWidth={1.5} />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="text-[15px] font-semibold text-[#16241B] leading-snug line-clamp-2 hover:text-[#1B6B44] transition-colors mb-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-[#58695E] mb-3 truncate">
          {lowStock ? (
            <span className="text-[#B8631B] font-medium">Only {product.stock} left</span>
          ) : outOfStock ? (
            <span className="text-[#991B1B] font-medium">Restocking soon</span>
          ) : (
            <span>{product.brand}</span>
          )}
        </p>

        {/* Bottom Price + Action row pinned to baseline */}
        <div className="mt-auto pt-3 border-t border-[#F0F1EC] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-base font-bold text-[#16241B] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-[#7B887E] line-through tabular-nums">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          {cartItem ? (
            <div className="inline-flex items-center bg-[#1B6B44] text-white rounded-lg overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartItem.quantity - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
                className="w-8 h-8 flex items-center justify-center hover:bg-[#145335] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-semibold tabular-nums min-w-[24px] text-center">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartItem.quantity + 1)}
                aria-label={`Increase quantity of ${product.name}`}
                className="w-8 h-8 flex items-center justify-center hover:bg-[#145335] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id, 1, false)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                outOfStock
                  ? 'bg-[#EEF0EC] text-[#8B978E] cursor-not-allowed'
                  : 'bg-[#E5F1EA] text-[#145335] hover:bg-[#1B6B44] hover:text-white'
              }`}
            >
              {outOfStock ? 'Unavailable' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
