import {Link} from 'react-router-dom';
import {Heart, ShoppingBag, Trash2} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR, getDiscountPercent} from '../utils/format';
import ProductImage from '../components/ProductImage';

export default function WishlistPage() {
  const {products, wishlist, toggleWishlist, moveWishlistToCart, addToCart} = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const addAllToCart = () => {
    savedProducts.forEach((p) => {
      if (p.stock > 0) addToCart(p.id, 1, false);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE] mb-8">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1">
            Saved favourites <span aria-hidden="true">·</span>{' '}
            <span className="tabular-nums">{savedProducts.length}</span> item
            {savedProducts.length === 1 ? '' : 's'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            Your Wishlist
          </h1>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={addAllToCart}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            Add All to Cart
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E3E5DE] p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-[#EEF3EE] text-[#1B6B44] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6" strokeWidth={1.7} />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#16241B] mb-2">
            Nothing saved yet
          </h2>
          <p className="text-sm text-[#58695E] max-w-md mx-auto mb-6">
            Tap the heart icon on any grocery item to save it here for quick weekly reordering.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold hover:bg-[#145335]"
          >
            Explore Groceries
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {savedProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.mrp);
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-[#E3E5DE] overflow-hidden flex flex-col"
              >
                <Link to={`/product/${product.id}`} className="aspect-[4/3] overflow-hidden block">
                  <ProductImage
                    imageKey={product.imageKey}
                    imageUrl={product.imageUrl}
                    focus={product.focus}
                    zoom={product.zoom}
                    alt={product.name}
                    className="w-full h-full"
                  />
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-xs text-[#58695E] mb-1">
                    {product.brand} · {product.unit}
                  </p>
                  <Link
                    to={`/product/${product.id}`}
                    className="text-[15px] font-semibold text-[#16241B] hover:text-[#1B6B44] line-clamp-2 mb-2"
                  >
                    {product.name}
                  </Link>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-base font-bold text-[#16241B] tabular-nums">
                      {formatINR(product.price)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs text-[#7E8C82] line-through tabular-nums">
                        {formatINR(product.mrp)}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => moveWishlistToCart(product.id)}
                      className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#1B6B44] text-white hover:bg-[#145335] disabled:bg-[#DCE0DA] disabled:text-[#7E8C82] transition-colors"
                    >
                      {product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="w-9 h-9 rounded-lg border border-[#E0E4DD] flex items-center justify-center text-[#58695E] hover:text-[#991B1B] hover:border-[#F3C5C5] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
