import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, Clock, ShieldCheck, Sprout, Truck} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {IMAGE_MAP} from '../data/images';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';

export default function HomePage() {
  const {categories, products, showToast} = useStore();
  const [activeTab, setActiveTab] = useState<string>('featured');

  const showcasedProducts = useMemo(() => {
    if (activeTab === 'featured') {
      return products.filter((p) => p.featured).slice(0, 8);
    }
    if (activeTab === 'deals') {
      return [...products]
        .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
        .slice(0, 8);
    }
    return products.filter((p) => p.category === activeTab).slice(0, 8);
  }, [products, activeTab]);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Coupon code ${code} copied to clipboard`, 'success');
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* 1. Storefront Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="relative rounded-2xl overflow-hidden bg-[#13261B] min-h-[420px] sm:min-h-[490px] flex items-end lg:items-center">
          <img
            src={IMAGE_MAP.hero}
            alt="FreshBasket wicker basket filled with organic greens, citrus, heirloom tomatoes, sourdough loaf, and milk bottle"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E14]/88 via-[#0D1E14]/45 to-[#0D1E14]/15 lg:bg-gradient-to-r lg:from-[#0D1E14]/85 lg:via-[#0D1E14]/48 lg:to-transparent" />

          <div className="relative z-10 p-7 sm:p-12 lg:p-16 max-w-2xl text-white">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#CFE3D6] mb-3">
              Morning farm harvest · Delivered in 30–45 minutes
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-tight text-balance mb-4">
              Fresh groceries, chosen as carefully as you would.
            </h1>
            <p className="text-sm sm:text-base text-[#E2ECE5] leading-relaxed max-w-lg mb-7">
              Shop 64+ farm-picked fruits, crisp vegetables, A2 dairy, warm sourdough, and pantry essentials priced fairly in Indian Rupees.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1B6B44] hover:bg-[#238253] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Shop All Groceries</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?sort=discount"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/20 text-white text-sm font-semibold backdrop-blur-sm border border-white/20 transition-colors whitespace-nowrap"
              >
                View Today’s Deals
              </Link>
            </div>
          </div>
        </div>

        {/* Clean 4-column Promise Strip below hero */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-6 pt-6 border-t border-[#E3E5DE]">
          {[
            {icon: Sprout, title: 'Farm Direct', desc: 'Harvested daily from regional growers'},
            {icon: Clock, title: '30–45 Min Express', desc: 'Choose instant or scheduled slots'},
            {icon: Truck, title: 'Free Delivery ₹499+', desc: 'Flat ₹40 fee on smaller baskets'},
            {icon: ShieldCheck, title: 'Quality Guaranteed', desc: 'Instant refund on damaged produce'},
          ].map(({icon: Icon, title, desc}) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF3EE] text-[#1B6B44] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <h2 className="font-sans text-sm font-semibold text-[#16241B]">{title}</h2>
                <p className="text-xs text-[#58695E] leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#58695E] mb-1">Eight curated aisles</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B6B44] hover:text-[#145335] whitespace-nowrap"
          >
            <span>Explore full catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="group bg-white rounded-xl border border-[#E3E5DE] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(22,36,27,0.16)] flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ProductImage
                    imageKey={cat.imageKey}
                    focus={cat.focus}
                    zoom={cat.zoom}
                    alt={cat.name}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-semibold text-[#16241B] group-hover:text-[#1B6B44] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#58695E] tabular-nums">{count} items</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7D8C81] group-hover:text-[#1B6B44] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Harvest & Filterable Picks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div>
            <p className="text-xs font-medium text-[#58695E] mb-1">Freshly restocked today</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
              Handpicked Everyday Favourites
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EEF0EB] rounded-lg overflow-x-auto no-scrollbar max-w-full">
            {[
              {id: 'featured', label: 'Featured'},
              {id: 'deals', label: 'Top Deals'},
              {id: 'fruits', label: 'Fruits'},
              {id: 'vegetables', label: 'Vegetables'},
              {id: 'dairy', label: 'Dairy'},
              {id: 'snacks', label: 'Snacks'},
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#145335] shadow-xs'
                    : 'text-[#58695E] hover:text-[#16241B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {showcasedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Editorial Promotional Split Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Promo 1 */}
          <div className="bg-[#EEF3EE] rounded-2xl border border-[#DCE5DC] p-8 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#145335] mb-2">Weekly Pantry Savings</p>
              <h2 className="font-display text-3xl font-semibold text-[#16241B] leading-tight text-balance mb-3">
                Flat ₹100 off your monthly grain & dry fruit restock.
              </h2>
              <p className="text-sm text-[#4D5F53] leading-relaxed max-w-md">
                Stock up on aged basmati rice, unpolished toor dal, stone-ground atta, and roasted almonds on orders above ₹899.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCopyCoupon('SAVE100')}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-white border border-[#CFDAD0] text-[#145335] hover:bg-[#FAF8F4] transition-colors tracking-wide"
              >
                Copy Code: SAVE100
              </button>
              <Link
                to="/shop?category=grains"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145335] hover:underline"
              >
                <span>Shop Grains & Dal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Promo 2 */}
          <div className="relative rounded-2xl overflow-hidden bg-[#1D3527] min-h-[260px] flex items-end p-8 sm:p-10">
            <img
              src={IMAGE_MAP.dairy_bakery}
              alt="Fresh milk bottle, paneer, eggs, sourdough loaf, and butter croissants"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102318]/90 via-[#102318]/45 to-transparent" />
            <div className="relative z-10 text-white max-w-md">
              <p className="text-xs font-medium text-[#D3E5D9] mb-1.5">Morning Bake & Dairy Drop</p>
              <h2 className="font-display text-3xl font-semibold leading-tight mb-3 text-balance">
                Save 10% on breakfast essentials with code FRESH10.
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyCoupon('FRESH10')}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#145335] hover:bg-[#F3F5F1] transition-colors"
                >
                  Copy FRESH10
                </button>
                <Link
                  to="/shop?category=bakery"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline"
                >
                  <span>Visit Bakery</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
