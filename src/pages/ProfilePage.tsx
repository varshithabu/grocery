import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {LogOut, MapPin, Plus, RotateCcw, Trash2, User as UserIcon} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {Address} from '../types';
import {formatDate, formatINR} from '../utils/format';

export default function ProfilePage() {
  const {
    currentUser,
    orders,
    wishlist,
    logout,
    updateProfile,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    resetDemoData,
  } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState<Omit<Address, 'id'>>({
    label: 'Home',
    fullName: currentUser?.name ?? '',
    phone: currentUser?.phone ?? '',
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: false,
  });

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-[#EEF3EE] text-[#1B6B44] flex items-center justify-center mx-auto mb-4">
          <UserIcon className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#16241B] mb-2">
          Sign in to manage your profile
        </h1>
        <p className="text-sm text-[#58695E] mb-6">
          Save delivery addresses, view your order savings, and manage your FreshBasket account.
        </p>
        <Link
          to="/auth?redirect=/profile"
          className="inline-flex px-6 py-2.5 rounded-lg bg-[#1B6B44] text-white text-sm font-semibold hover:bg-[#145335]"
        >
          Sign In / Demo Access
        </Link>
      </div>
    );
  }

  const userOrders = orders.filter((o) => o.userId === currentUser.id);
  const totalSpent = userOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const totalSaved = userOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.productDiscount + o.couponDiscount, 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({name: name.trim(), phone: phone.trim()});
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrForm.street.trim() || !addrForm.pincode.trim()) return;
    addAddress(addrForm);
    setShowAddrForm(false);
    setAddrForm({
      label: 'Home',
      fullName: currentUser.name,
      phone: currentUser.phone,
      street: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '',
      isDefault: false,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3E5DE]">
        <div>
          <p className="text-xs font-medium text-[#58695E] mb-1">
            {currentUser.role === 'admin' ? 'Store Administrator' : 'Customer Account'} · Member since{' '}
            {formatDate(currentUser.joinedAt)}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16241B] tracking-tight">
            {currentUser.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4DAD2] text-[#47594D] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#F3C5C5] transition-colors self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {/* Quick Account Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {label: 'Orders Placed', value: userOrders.length},
          {label: 'Total Spent', value: formatINR(totalSpent)},
          {label: 'Lifetime Savings', value: formatINR(totalSaved)},
          {label: 'Wishlist Items', value: wishlist.length},
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-[#E3E5DE] rounded-xl p-4">
            <p className="text-xs text-[#58695E] mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#16241B] tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Details Form */}
        <section className="lg:col-span-5 bg-white border border-[#E3E5DE] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#16241B]">Personal Details</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Email (Simulated Auth)</label>
              <input
                type="email"
                disabled
                value={currentUser.email}
                className="w-full px-3 py-2 text-sm border border-[#E3E5DE] rounded-lg bg-[#F1F2EE] text-[#6B7A70]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors"
            >
              Save Changes
            </button>
          </form>

          <div className="pt-4 border-t border-[#F0F1EC] flex flex-col gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#58695E] hover:text-[#16241B] py-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Default Demo Data
            </button>
          </div>
        </section>

        {/* Saved Addresses */}
        <section className="lg:col-span-7 bg-white border border-[#E3E5DE] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#1B6B44]" />
              <h2 className="text-base font-semibold text-[#16241B]">Saved Addresses</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B44] hover:text-[#145335]"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddrForm ? 'Cancel' : 'Add Address'}
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="bg-[#FAF8F4] border border-[#E3E5DE] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input
                type="text"
                placeholder="Label (Home, Office)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({...addrForm, label: e.target.value})}
                className="px-3 py-2 text-xs border border-[#D4DAD2] rounded-lg bg-white"
              />
              <input
                type="text"
                placeholder="6-digit Pincode"
                maxLength={6}
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({...addrForm, pincode: e.target.value.replace(/\D/g, '')})}
                className="px-3 py-2 text-xs border border-[#D4DAD2] rounded-lg bg-white tabular-nums"
              />
              <input
                type="text"
                placeholder="Street address, flat no."
                value={addrForm.street}
                onChange={(e) => setAddrForm({...addrForm, street: e.target.value})}
                className="sm:col-span-2 px-3 py-2 text-xs border border-[#D4DAD2] rounded-lg bg-white"
              />
              <input
                type="text"
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm({...addrForm, city: e.target.value})}
                className="px-3 py-2 text-xs border border-[#D4DAD2] rounded-lg bg-white"
              />
              <input
                type="text"
                placeholder="State"
                value={addrForm.state}
                onChange={(e) => setAddrForm({...addrForm, state: e.target.value})}
                className="px-3 py-2 text-xs border border-[#D4DAD2] rounded-lg bg-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2 rounded-lg bg-[#1B6B44] text-white text-xs font-semibold hover:bg-[#145335]"
              >
                Save Delivery Address
              </button>
            </form>
          )}

          {currentUser.addresses.length === 0 ? (
            <p className="text-sm text-[#58695E] py-4">No delivery addresses saved yet.</p>
          ) : (
            <div className="space-y-3">
              {currentUser.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-[#E3E5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="text-xs space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#16241B] text-sm">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-semibold text-[#145335]">· Default</span>
                      )}
                    </div>
                    <p className="text-[#47594D]">
                      {addr.street}, {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-[#58695E] tabular-nums">{addr.phone}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="text-xs font-semibold text-[#1B6B44] hover:underline"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label} address`}
                      className="p-1.5 text-[#7E8C82] hover:text-[#991B1B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
