import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  BarChart3,
  Edit3,
  FolderKanban,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {Category, ImageKey, OrderStatus, Product} from '../types';
import {IMAGE_LABELS} from '../data/images';
import {
  ORDER_STATUS_SEQUENCE,
  formatDateTime,
  formatINR,
  getStatusStyle,
} from '../utils/format';
import {CategorySalesChart, RevenueBarChart} from '../components/AnalyticsCharts';
import ProductImage from '../components/ProductImage';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders';

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  name: '',
  category: 'fruits',
  brand: 'FreshBasket Farm',
  price: 99,
  mrp: 120,
  unit: '500 g',
  rating: 4.6,
  reviews: 12,
  stock: 25,
  imageKey: 'fruits',
  focus: '50% 50%',
  zoom: 1.2,
  origin: 'India',
  shelfLife: '5 days',
  description: '',
  highlights: ['Fresh quality checked', 'Sourced responsibly'],
  featured: false,
};

export default function AdminDashboardPage() {
  const {
    currentUser,
    quickDemoLogin,
    products,
    categories,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [orderFilter, setOrderFilter] = useState<string>('all');

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>(EMPTY_PRODUCT);
  const [highlightsText, setHighlightsText] = useState('');

  // Category state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImg, setNewCatImg] = useState<ImageKey>('fruits');
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  // Analytics calculations
  const analytics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const avgOrderValue = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;
    const lowStockProducts = products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock);
    const outOfStockCount = products.filter((p) => p.stock === 0).length;

    // 7-day trend
    const days: { dateKey: string; label: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric'});
      days.push({dateKey, label, revenue: 0, orders: 0});
    }
    for (const o of activeOrders) {
      const key = o.createdAt.slice(0, 10);
      const bucket = days.find((d) => d.dateKey === key);
      if (bucket) {
        bucket.revenue += o.total;
        bucket.orders += 1;
      }
    }

    // Category revenue breakdown
    const catMap = new Map<string, { revenue: number; units: number }>();
    for (const o of activeOrders) {
      for (const item of o.items) {
        const prod = products.find((p) => p.id === item.productId);
        const catId = prod?.category ?? 'other';
        const prev = catMap.get(catId) ?? {revenue: 0, units: 0};
        catMap.set(catId, {
          revenue: prev.revenue + item.price * item.quantity,
          units: prev.units + item.quantity,
        });
      }
    }
    const categorySales = Array.from(catMap.entries())
      .map(([catId, val]) => ({
        name: categories.find((c) => c.id === catId)?.name ?? catId,
        revenue: val.revenue,
        units: val.units,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    return {
      totalRevenue,
      totalOrders: orders.length,
      deliveredCount: orders.filter((o) => o.status === 'Delivered').length,
      avgOrderValue,
      lowStockProducts,
      outOfStockCount,
      dailyTrend: days,
      categorySales,
    };
  }, [orders, products, categories]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCatFilter !== 'all' && p.category !== prodCatFilter) return false;
      if (q && !`${p.name} ${p.brand} ${p.id}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, prodSearch, prodCatFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  // Demo admin access guard
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white rounded-2xl border border-[#E3E5DE] p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#FCF5E3] text-[#8A5B0A] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
              Admin Dashboard Access
            </h1>
            <p className="text-sm text-[#58695E]">
              Sign in with the simulated administrator account to manage inventory, categories, customer orders, and revenue analytics.
            </p>
          </div>
          <div className="bg-[#FAF8F4] border border-[#E3E5DE] rounded-xl p-4 text-xs text-[#47594D] space-y-1">
            <p>
              <span className="font-semibold text-[#16241B]">Demo Email:</span> admin@freshbasket.in
            </p>
            <p>
              <span className="font-semibold text-[#16241B]">Demo Password:</span> admin123
            </p>
          </div>
          <button
            type="button"
            onClick={() => quickDemoLogin('admin')}
            className="w-full py-3 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors"
          >
            Enter Demo Admin Dashboard
          </button>
        </div>
      </div>
    );
  }

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({...EMPTY_PRODUCT, category: categories[0]?.id ?? 'fruits'});
    setHighlightsText('Fresh quality checked\nSourced responsibly');
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    const {id: _omit, ...rest} = prod;
    setProductForm(rest);
    setHighlightsText(prod.highlights.join('\n'));
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanPrice = Math.max(1, Number(productForm.price) || 1);
    const cleanMrp = Math.max(cleanPrice, Number(productForm.mrp) || cleanPrice);
    const payload = {
      ...productForm,
      name: productForm.name.trim(),
      price: cleanPrice,
      mrp: cleanMrp,
      stock: Math.max(0, Number(productForm.stock) || 0),
      rating: Math.min(5, Math.max(1, Number(productForm.rating) || 4.5)),
      highlights: highlights.length > 0 ? highlights : ['Quality inspected'],
    };
    if (editingProduct) {
      updateProduct({...payload, id: editingProduct.id});
    } else {
      addProduct(payload);
    }
    setProductModalOpen(false);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = addCategory({
      name: newCatName.trim(),
      description: newCatDesc.trim() || `Curated ${newCatName.trim().toLowerCase()} essentials.`,
      imageKey: newCatImg,
      accentBg: '#F2F5F0',
    });
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
  };

  const handleDeleteCategory = (catId: string) => {
    const res = deleteCategory(catId);
    if (!res.ok) showToast(res.message, 'warning');
  };

  const tabs: { id: AdminTab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    {id: 'overview', label: 'Analytics', icon: BarChart3},
    {id: 'products', label: 'Products & Stock', icon: Package, badge: analytics.lowStockProducts.length},
    {id: 'categories', label: 'Categories', icon: FolderKanban},
    {id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.filter((o) => o.status === 'Order Placed').length},
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE]">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1">
            Admin Console · Signed in as {currentUser.name}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            Store Operations
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddProduct}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#EEF0EB] rounded-lg overflow-x-auto no-scrollbar max-w-full">
        {tabs.map(({id, label, icon: Icon, badge}) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-white text-[#145335] shadow-xs'
                : 'text-[#58695E] hover:text-[#16241B]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            {typeof badge === 'number' && badge > 0 && (
              <span className="text-[11px] tabular-nums opacity-75">({badge})</span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-5">
              <p className="text-xs text-[#58695E] mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-[#16241B] tabular-nums">
                {formatINR(analytics.totalRevenue)}
              </p>
              <p className="text-[11px] text-[#145335] mt-1">
                From {analytics.totalOrders} total orders
              </p>
            </div>
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-5">
              <p className="text-xs text-[#58695E] mb-1">Average Order Value</p>
              <p className="text-2xl font-bold text-[#16241B] tabular-nums">
                {formatINR(analytics.avgOrderValue)}
              </p>
              <p className="text-[11px] text-[#58695E] mt-1">
                {analytics.deliveredCount} delivered orders
              </p>
            </div>
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-5">
              <p className="text-xs text-[#58695E] mb-1">Active Catalogue</p>
              <p className="text-2xl font-bold text-[#16241B] tabular-nums">{products.length}</p>
              <p className="text-[11px] text-[#58695E] mt-1">
                Across {categories.length} categories
              </p>
            </div>
            <div className="bg-white border border-[#E3E5DE] rounded-xl p-5">
              <p className="text-xs text-[#58695E] mb-1">Low-Stock Alerts</p>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  analytics.lowStockProducts.length > 0 ? 'text-[#B8631B]' : 'text-[#145335]'
                }`}
              >
                {analytics.lowStockProducts.length}
              </p>
              <p className="text-[11px] text-[#58695E] mt-1">
                {analytics.outOfStockCount} out of stock
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <RevenueBarChart data={analytics.dailyTrend} />
            </div>
            <div className="lg:col-span-5">
              <CategorySalesChart data={analytics.categorySales} />
            </div>
          </div>

          {/* Low-stock alert panel */}
          <div className="bg-white border border-[#E3E5DE] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#ECEDE8] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#B8631B]" />
                <h2 className="text-sm font-semibold text-[#16241B]">
                  Low-Stock Inventory Alerts (&lt; 10 units)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTab('products')}
                className="text-xs font-semibold text-[#1B6B44] hover:underline"
              >
                Manage All Stock
              </button>
            </div>

            {analytics.lowStockProducts.length === 0 ? (
              <p className="p-6 text-sm text-[#58695E] text-center">
                All products are well stocked above 10 units.
              </p>
            ) : (
              <div className="divide-y divide-[#F0F1EC]">
                {analytics.lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#16241B] truncate">{p.name}</p>
                      <p className="text-xs text-[#58695E]">
                        {categories.find((c) => c.id === p.category)?.name ?? p.category} · {p.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          p.stock === 0 ? 'text-[#991B1B]' : 'text-[#B8631B]'
                        }`}
                      >
                        {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustStock(p.id, 20)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#E5F1EA] text-[#145335] hover:bg-[#1B6B44] hover:text-white transition-colors"
                      >
                        +20 Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS & INVENTORY */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7A70] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Search by product name, brand, or ID..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D4DAD2] rounded-lg"
              />
            </div>
            <select
              value={prodCatFilter}
              onChange={(e) => setProdCatFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-[#D4DAD2] rounded-lg"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-[#E3E5DE] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#E3E5DE] bg-[#FAF8F4] text-xs font-semibold text-[#58695E]">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">MRP</th>
                  <th className="py-3 px-4 text-center">Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {filteredProducts.map((p) => {
                  const low = p.stock < 10;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-9 rounded-md overflow-hidden shrink-0">
                            <ProductImage
                              imageKey={p.imageKey}
                              imageUrl={p.imageUrl}
                              focus={p.focus}
                              zoom={p.zoom}
                              alt={p.name}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#16241B] truncate max-w-[240px]">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#58695E] truncate">{p.brand} · {p.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-[#47594D] capitalize">
                        {categories.find((c) => c.id === p.category)?.name ?? p.category}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold tabular-nums text-[#16241B]">
                        {formatINR(p.price)}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums text-[#7E8C82]">
                        {formatINR(p.mrp)}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, -1)}
                            aria-label="Decrease stock"
                            className="w-6 h-6 rounded border border-[#D4DAD2] text-xs font-semibold hover:bg-[#F0F1EC]"
                          >
                            −
                          </button>
                          <span
                            className={`w-8 text-center text-xs font-bold tabular-nums ${
                              p.stock === 0
                                ? 'text-[#991B1B]'
                                : low
                                ? 'text-[#B8631B]'
                                : 'text-[#145335]'
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 5)}
                            aria-label="Add 5 stock"
                            className="px-1.5 h-6 rounded border border-[#D4DAD2] text-[11px] font-semibold hover:bg-[#E5F1EA] hover:text-[#145335]"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 rounded-md text-[#47594D] hover:bg-[#EEF3EE] hover:text-[#145335]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="p-1.5 rounded-md text-[#7E8C82] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 bg-white border border-[#E3E5DE] rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-[#16241B]">Create New Category</h2>
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Category Name *</label>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Organic Spices"
                className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Description</label>
              <textarea
                rows={2}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Short aisle description"
                className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Cover Photo</label>
              <select
                value={newCatImg}
                onChange={(e) => setNewCatImg(e.target.value as ImageKey)}
                className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              >
                {IMAGE_LABELS.map((img) => (
                  <option key={img.key} value={img.key}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold"
            >
              Add Category
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;
              const isEditing = editingCat?.id === cat.id;

              return (
                <div key={cat.id} className="bg-white border border-[#E3E5DE] rounded-xl p-4 space-y-3">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editingCat.name}
                        onChange={(e) => setEditingCat({...editingCat, name: e.target.value})}
                        className="w-full px-3 py-1.5 text-sm border border-[#D4DAD2] rounded-lg"
                      />
                      <textarea
                        rows={2}
                        value={editingCat.description}
                        onChange={(e) => setEditingCat({...editingCat, description: e.target.value})}
                        className="w-full px-3 py-1.5 text-xs border border-[#D4DAD2] rounded-lg"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateCategory(editingCat);
                            setEditingCat(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1B6B44] text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCat(null)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4DAD2]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#16241B]">{cat.name}</h3>
                          <p className="text-xs text-[#58695E] tabular-nums">{count} products</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingCat(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="p-1.5 text-[#58695E] hover:text-[#145335]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            aria-label={`Delete ${cat.name}`}
                            className="p-1.5 text-[#7E8C82] hover:text-[#991B1B]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[#58695E] leading-relaxed">{cat.description}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS MANAGEMENT */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', ...ORDER_STATUS_SEQUENCE, 'Cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setOrderFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  orderFilter === status
                    ? 'bg-[#1B6B44] border-[#1B6B44] text-white'
                    : 'bg-white border-[#DCE0D8] text-[#47594D]'
                }`}
              >
                {status === 'all' ? 'All Orders' : status}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E3E5DE] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E3E5DE] bg-[#FAF8F4] text-xs font-semibold text-[#58695E]">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items & Payment</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {filteredOrders.map((order) => {
                  const style = getStatusStyle(order.status);
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4 align-top">
                        <p className="font-semibold text-[#16241B] tabular-nums">{order.id}</p>
                        <p className="text-[11px] text-[#58695E]">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <p className="font-medium text-[#16241B]">{order.customerName}</p>
                        <p className="text-xs text-[#58695E]">{order.address.city} · {order.address.pincode}</p>
                      </td>
                      <td className="py-3 px-4 align-top text-xs text-[#47594D]">
                        <p className="font-medium text-[#16241B]">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} items · {order.paymentMethod}
                        </p>
                        <p className="text-[#58695E] truncate max-w-[240px]">
                          {order.items.map((i) => i.name).join(', ')}
                        </p>
                      </td>
                      <td className="py-3 px-4 align-top text-right font-bold text-[#16241B] tabular-nums">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          aria-label={`Update status for ${order.id}`}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border ${style.bg} ${style.text} ${style.border}`}
                        >
                          {[...ORDER_STATUS_SEQUENCE, 'Cancelled'].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredOrders.length === 0 && (
              <p className="p-8 text-center text-sm text-[#58695E]">No orders match this status.</p>
            )}
          </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#16241B]/45 backdrop-blur-[2px]"
            onClick={() => setProductModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E3E5DE] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#16241B]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-[#58695E] hover:text-[#16241B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#47594D] mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Category</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Brand</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({...productForm, brand: e.target.value})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={1}
                  value={productForm.price}
                  onChange={(e) => setProductForm({...productForm, price: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">MRP (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={productForm.mrp}
                  onChange={(e) => setProductForm({...productForm, mrp: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Unit / Weight</label>
                <input
                  type="text"
                  value={productForm.unit}
                  onChange={(e) => setProductForm({...productForm, unit: e.target.value})}
                  placeholder="e.g. 500 g, 1 L"
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={productForm.stock}
                  onChange={(e) => setProductForm({...productForm, stock: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Photo Set</label>
                <select
                  value={productForm.imageKey}
                  onChange={(e) => setProductForm({...productForm, imageKey: e.target.value as ImageKey})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                >
                  {IMAGE_LABELS.map((img) => (
                    <option key={img.key} value={img.key}>{img.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#47594D] mb-1">Origin</label>
                <input
                  type="text"
                  value={productForm.origin}
                  onChange={(e) => setProductForm({...productForm, origin: e.target.value})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#47594D] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#47594D] mb-1">
                  Highlights (one per line)
                </label>
                <textarea
                  rows={2}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-medium text-[#47594D]">
                <input
                  type="checkbox"
                  checked={Boolean(productForm.featured)}
                  onChange={(e) => setProductForm({...productForm, featured: e.target.checked})}
                  className="accent-[#1B6B44]"
                />
                Feature on Homepage
              </label>

              <div className="sm:col-span-2 flex justify-end gap-2.5 pt-3 border-t border-[#F0F1EC]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAD2] text-sm font-semibold text-[#47594D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
