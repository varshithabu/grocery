import {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Search, SlidersHorizontal, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import {getDiscountPercent} from '../utils/format';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export default function ShopPage() {
  const {products, categories} = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'featured';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [maxPrice, setMaxPrice] = useState<number>(800);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [dealsOnly, setDealsOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);

  useEffect(() => {
    const cat = searchParams.get('category') || 'all';
    const q = searchParams.get('q') || '';
    const s = (searchParams.get('sort') as SortOption) || 'featured';
    setSelectedCategory(cat);
    setSearchQuery(q);
    if (['featured', 'price-asc', 'price-desc', 'rating', 'discount'].includes(s)) {
      setSortBy(s);
    }
  }, [searchParams]);

  const updateCategory = (catId: string) => {
    setSelectedCategory(catId);
    setVisibleCount(16);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(800);
    setInStockOnly(false);
    setDealsOnly(false);
    setVisibleCount(16);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.description} ${p.origin}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (p.price > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (dealsOnly && getDiscountPercent(p.price, p.mrp) < 18) return false;
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case 'discount':
        list = [...list].sort(
          (a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
        );
        break;
      case 'featured':
      default:
        list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        break;
    }

    return list;
  }, [products, selectedCategory, searchQuery, maxPrice, inStockOnly, dealsOnly, sortBy]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);
  const hasFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim().length > 0 ||
    maxPrice < 800 ||
    inStockOnly ||
    dealsOnly;

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE]">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1">
            FreshBasket Catalogue <span aria-hidden="true">·</span>{' '}
            <span className="tabular-nums">{filteredProducts.length}</span> product
            {filteredProducts.length === 1 ? '' : 's'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            {activeCategoryObj ? activeCategoryObj.name : 'All Groceries'}
          </h1>
          {activeCategoryObj && (
            <p className="text-sm text-[#58695E] mt-1">{activeCategoryObj.description}</p>
          )}
        </div>

        {/* Search & Sort toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6B7A70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(16);
              }}
              placeholder="Search products or brands..."
              aria-label="Search products"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D8DDD6] rounded-lg text-[#16241B] placeholder:text-[#7E8C82]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="px-3 py-2 text-sm bg-white border border-[#D8DDD6] rounded-lg text-[#16241B] font-medium"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Savings</option>
          </select>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 py-5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => updateCategory('all')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            selectedCategory === 'all'
              ? 'bg-[#1B6B44] border-[#1B6B44] text-white'
              : 'bg-white border-[#DDE1DA] text-[#47594D] hover:border-[#B6C4B9]'
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#1B6B44] border-[#1B6B44] text-white'
                  : 'bg-white border-[#DDE1DA] text-[#47594D] hover:border-[#B6C4B9]'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#ECEDE8] text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B4C41]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </span>
          <label className="inline-flex items-center gap-2 text-[#47594D]">
            <span>Max Price:</span>
            <input
              type="range"
              min={50}
              max={800}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-[#1B6B44] w-24 sm:w-32"
            />
            <span className="font-semibold text-[#16241B] tabular-nums w-12">₹{maxPrice}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-[#47594D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#1B6B44] rounded"
            />
            In stock only
          </label>
          <label className="inline-flex items-center gap-1.5 text-[#47594D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealsOnly}
              onChange={(e) => setDealsOnly(e.target.checked)}
              className="accent-[#1B6B44] rounded"
            />
            18%+ discount
          </label>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B44] hover:text-[#145335]"
          >
            <X className="w-3.5 h-3.5" />
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {displayedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E3E5DE] p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#16241B] mb-2">
            No matching groceries found
          </h2>
          <p className="text-sm text-[#58695E] mb-6 max-w-md mx-auto">
            Try clearing your search keyword or raising the maximum price slider to explore all {products.length} fresh items.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1B6B44] text-white hover:bg-[#145335] transition-colors"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length > displayedProducts.length && (
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 16)}
                className="px-6 py-2.5 text-sm font-semibold rounded-lg border border-[#1B6B44] text-[#145335] hover:bg-[#E5F1EA] transition-colors"
              >
                Load More ({filteredProducts.length - displayedProducts.length} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredProducts.length)}
                className="px-4 py-2.5 text-sm font-medium text-[#58695E] hover:text-[#16241B]"
              >
                Show All {filteredProducts.length}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
