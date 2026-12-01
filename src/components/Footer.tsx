import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { addSubscriber, categories, storefrontSettings } = useStore();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'error' | 'done'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus('error');
      setMsg('Enter a valid email address.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setMsg('Please check the consent box to subscribe.');
      return;
    }
    try {
      await addSubscriber({
        email: email.trim(),
        consentGiven: true,
        source: 'newsletter',
      });
      setStatus('done');
      setMsg('Subscribed. Thank you for joining CraftedLabs.');
      setEmail('');
      setConsent(false);
    } catch (err) {
      setStatus('error');
      setMsg(err instanceof Error ? err.message : 'Subscription failed.');
    }
  };

  return (
    <footer className="bg-[#1E1F24] text-[#FAF9F5] pt-14 pb-10">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-serif-editorial font-semibold text-xl text-[#FAF9F5]">
              {storefrontSettings.storeName || 'CraftedLabs'}
            </p>
            <p className="text-sm text-white/70 max-w-[36ch] leading-relaxed">
              Practical digital resources, creative tools, guides, and ideas
              designed to help you learn, build, and grow.
            </p>
            <p className="text-xs text-white/60 pt-1">
              <a
                href="mailto:hello@craftedlabs.store"
                className="hover:text-white underline underline-offset-4"
              >
                hello@craftedlabs.store
              </a>
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link to="/books" className="hover:text-white">
                  All Products
                </Link>
              </li>
              {categories.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/books?category=${encodeURIComponent(cat.id)}`}
                    className="hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link to="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white">
                  Journal
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white">
                  Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Updates
            </h3>
            <p className="text-sm text-white/70">
              New guides, templates, and free starter resources.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email address for updates"
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#E56B5D]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#E56B5D] hover:bg-[#D25B4D] text-[#FAF9F5] text-sm font-semibold whitespace-nowrap shrink-0 btn-tactile cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              <label className="flex items-start gap-2 text-xs text-white/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-[#E56B5D]"
                />
                <span>
                  I agree to receive {storefrontSettings.storeName || 'CraftedLabs'} updates.
                </span>
              </label>
              {status !== 'idle' && (
                <p
                  className={`text-xs ${
                    status === 'done' ? 'text-[#F3F1EA]' : 'text-[#E56B5D]'
                  }`}
                >
                  {msg}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <span>
            © {new Date().getFullYear()} {storefrontSettings.storeName || 'CraftedLabs'}. All
            rights reserved.
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/legal/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/legal/terms" className="hover:text-white">
              Terms of Use
            </Link>
            <Link to="/legal/refund" className="hover:text-white">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
