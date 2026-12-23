import {useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {Leaf, ShieldCheck, UserCheck} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {IMAGE_MAP} from '../data/images';

export default function AuthPage() {
  const {login, signup, quickDemoLogin} = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      navigate(res.user?.role === 'admin' && redirect === '/' ? '/admin' : redirect);
    } else {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('Please complete all required fields.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      const res = signup(name, email, phone, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      navigate(redirect);
    }
  };

  const handleDemo = (role: 'customer' | 'admin') => {
    quickDemoLogin(role);
    navigate(role === 'admin' ? '/admin' : redirect);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-2xl border border-[#E3E5DE] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_18px_40px_-24px_rgba(22,36,27,0.16)]">
        {/* Left editorial photo panel */}
        <div className="relative lg:col-span-5 min-h-[220px] lg:min-h-full bg-[#13261B] flex items-end p-8">
          <img
            src={IMAGE_MAP.vegetables}
            alt="Fresh farm vegetables on cream marble counter"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E14]/90 via-[#0D1E14]/45 to-transparent" />
          <div className="relative z-10 text-white">
            <div className="inline-flex items-center gap-2 font-display text-2xl font-semibold mb-2">
              <Leaf className="w-5 h-5 text-[#7AC59B]" />
              <span>FreshBasket</span>
            </div>
            <p className="text-sm text-[#DDE8DF] leading-relaxed">
              Manage saved addresses, wishlist picks, order history, and store analytics — all persisted locally in your browser.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div>
            <div className="inline-flex items-center p-1 bg-[#EEF0EB] rounded-lg mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'login' ? 'bg-white text-[#145335] shadow-xs' : 'text-[#58695E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'signup' ? 'bg-white text-[#145335] shadow-xs' : 'text-[#58695E]'
                }`}
              >
                Create Account
              </button>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#16241B]">
              {mode === 'login' ? 'Welcome back' : 'Join FreshBasket'}
            </h1>
            <p className="text-xs text-[#58695E] mt-1">
              Simulated authentication powered by LocalStorage (no external server required).
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Menon"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#47594D] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 00000"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#47594D] mb-1">Password *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2.5 text-sm border border-[#D4DAD2] rounded-lg bg-[#FAF8F4]"
              />
            </div>

            {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1B6B44] hover:bg-[#145335] text-white text-sm font-semibold transition-colors"
            >
              {mode === 'login' ? 'Sign In' : 'Create Demo Account'}
            </button>
          </form>

          {/* One-click Demo Logins */}
          <div className="pt-5 border-t border-[#ECEEE9] space-y-3">
            <p className="text-xs font-medium text-[#58695E]">Quick One-Click Demo Accounts</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemo('customer')}
                className="p-3 rounded-xl border border-[#DCE5DC] bg-[#F4F8F4] hover:bg-[#E8F1E9] text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#145335] mb-0.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  Demo Customer
                </div>
                <p className="text-[11px] text-[#58695E]">ananya@freshbasket.in</p>
                <p className="text-[11px] text-[#58695E]">Pass: password123</p>
              </button>

              <button
                type="button"
                onClick={() => handleDemo('admin')}
                className="p-3 rounded-xl border border-[#E5DEC9] bg-[#FCF8EE] hover:bg-[#F7EEDB] text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6A4C10] mb-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Demo Admin
                </div>
                <p className="text-[11px] text-[#58695E]">admin@freshbasket.in</p>
                <p className="text-[11px] text-[#58695E]">Pass: admin123</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
