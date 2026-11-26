import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  cartCount,
  currentUser,
  dismissToast,
  findProduct,
  formatWhen,
  logout,
  money,
  referralLists,
  referralShareText,
  shareReferral,
  percentOff,
  rememberSearch,
  toggleWish,
  useDaraz,
  visibleProducts,
  wished,
} from './store';

const copy = {
  en: {
    searchPh: 'Search in Chinar',
    sell: 'Sell on Chinar',
    help: 'Help & support',
    login: 'Login',
    signup: 'Sign up',
    cart: 'Cart',
    categories: 'Categories',
    flash: 'Flash Sale',
    onSale: 'On Sale Now',
    shopAll: 'Shop all products',
    just: 'Just For You',
    buy: 'Buy Now',
    add: 'Add to Cart',
  },
};

export function useT() {
  return (key) => copy.en[key] || key;
}

export function useTitle(title) {
  useEffect(() => {
    document.title = `${title} | Chinar`;
  }, [title]);
}

export function Stars({ value }) {
  const full = Math.round(Number(value) || 0);
  return (
    <i className="dz-stars" aria-label={`${value || 0} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= full ? 'on' : ''}>★</i>
      ))}
    </i>
  );
}

function StarShape({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M12 2.8 14.6 8l5.8.8-4.2 4.1 1 5.7L12 15.8 6.8 18.6l1-5.7L3.6 8.8 9.4 8 12 2.8z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRating({ value, onChange }) {
  const [preview, setPreview] = useState(0);
  const score = Number(value) || 0;
  const shown = preview || score;

  function pick(star) {
    onChange(star);
  }

  function onKey(event, star) {
    const key = event.key;
    let next = null;
    if (key === 'ArrowRight' || key === 'ArrowUp') next = Math.min(5, (score || 0) + 1);
    else if (key === 'ArrowLeft' || key === 'ArrowDown') next = Math.max(1, (score || 1) - 1);
    else if (key === 'Home') next = 1;
    else if (key === 'End') next = 5;
    else if (/^[1-5]$/.test(key)) next = Number(key);
    if (!next) return;
    event.preventDefault();
    onChange(next);
    setPreview(next);
    const node = event.currentTarget.parentElement.querySelector(`[data-star="${next}"]`);
    if (node) node.focus();
  }

  return (
    <div
      className="dz-rate"
      role="radiogroup"
      aria-label="Your rating"
      onMouseLeave={() => setPreview(0)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(0);
      }}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= shown;
        return (
          <button
            type="button"
            key={star}
            data-star={star}
            role="radio"
            aria-checked={score === star}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            tabIndex={score === star || (score < 1 && star === 1) ? 0 : -1}
            className={filled ? 'on' : ''}
            onMouseEnter={() => setPreview(star)}
            onFocus={() => setPreview(star)}
            onClick={() => pick(star)}
            onKeyDown={(event) => onKey(event, star)}
          >
            <StarShape filled={filled} />
          </button>
        );
      })}
    </div>
  );
}

export function Img({ src, alt, className }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) {
    return <span className={`dz-ph ${className || ''}`}>{(alt || 'D').slice(0, 1)}</span>;
  }
  return <img src={src} alt={alt || ''} className={className || ''} onError={() => setBad(true)} />;
}

export function ProductCard({ product }) {
  const data = useDaraz();
  const off = percentOff(product.price, product.was);
  const on = wished(data, product.id);
  return (
    <Link to={`/p/${product.id}`} className="dz-pcard">
      <div className="dz-pcard-img">
        <Img src={product.images[0]} alt={product.title} />
        {product.mall && <span className="dz-mall">Mall</span>}
        <button
          type="button"
          className={`dz-wish ${on ? 'on' : ''}`}
          aria-label={on ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleWish(product.id);
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-9.1C5 8 6.8 6.2 9.2 6.2c1.3 0 2.4.6 2.8 1.6.4-1 1.5-1.6 2.8-1.6 2.4 0 4.2 1.8 4.2 4.7C19 15.6 12 20 12 20z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </button>
      </div>
      <div className="dz-pcard-title">{product.title}</div>
      <div className="dz-price">{money(product.price)}</div>
      <div className="dz-was">
        {off > 0 && <s>{money(product.was)}</s>}
        {off > 0 && <span>-{off}%</span>}
      </div>
    </Link>
  );
}

export function Qty({ value, max = 99, onChange }) {
  return (
    <div className="dz-qty">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Decrease quantity">−</button>
      <input
        aria-label="Quantity"
        value={value}
        onChange={(event) => onChange(Math.max(1, Math.min(max, Number(event.target.value) || 1)))}
      />
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}

export function Countdown({ end }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, end - now);
  const parts = [Math.floor(diff / 3600000), Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
  return (
    <span className="dz-count" aria-label="Time left">
      {parts.map((part, index) => (
        <span key={part + '-' + index}>
          {index > 0 ? ':' : ''}
          <b>{String(part).padStart(2, '0')}</b>
        </span>
      ))}
    </span>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="dz-modal" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="dz-modal-bg" aria-label="Close" onClick={onClose} />
      <div className="dz-modal-card">
        <button type="button" className="dz-modal-x" onClick={onClose} aria-label="Close">×</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function statusLabel(status) {
  return {
    pending: 'Pending',
    to_ship: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    return_requested: 'Return requested',
    returned: 'Returned',
  }[status] || status;
}

export function payLabel(method) {
  return { cod: 'Cash on delivery', card: 'Debit / credit card', jazzcash: 'JazzCash', easypaisa: 'EasyPaisa' }[method] || method;
}

function Logo() {
  return (
    <Link to="/" className="dz-brand" aria-label="Chinar home">
      <img src="/chinar-logo.png?v=5" alt="Chinar" />
    </Link>
  );
}

function SearchBox() {
  const data = useDaraz();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const t = useT();
  const hits = q.trim()
    ? visibleProducts(data).filter((product) => `${product.title} ${product.brand}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6)
    : [];
  return (
    <div className="dz-search">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          rememberSearch(q);
          setOpen(false);
          navigate(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <input
          aria-label={t('searchPh')}
          placeholder={t('searchPh')}
          value={q}
          onChange={(event) => setQ(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        />
        <button type="submit" aria-label="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <path d="M15.2 15.2L20 20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
      </form>
      {open && (
        <div className="dz-suggest">
          {!q.trim() && data.recentSearches.map((item) => (
            <button
              type="button"
              key={item}
              onMouseDown={() => {
                rememberSearch(item);
                navigate(`/search?q=${encodeURIComponent(item)}`);
              }}
            >
              {item} <small>recent</small>
            </button>
          ))}
          {hits.map((product) => (
            <Link key={product.id} to={`/p/${product.id}`} onMouseDown={() => setOpen(false)}>
              {product.title} <small>{money(product.price)}</small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Shell() {
  const data = useDaraz();
  const user = currentUser(data);
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const count = cartCount(data);
  const unread = user ? (data.notifications[user.id] || []).filter((item) => !item.read).length : 0;
  const hideSell = Boolean(user && (user.role === 'admin' || user.role === 'seller' || user.sellerId));

  useEffect(() => {
    setMenu(false);
  }, [location.pathname, location.search]);

  return (
    <div className="dz">
      <header className="dz-header">
        <div className="dz-head">
          <div className="dz-top">
            {!hideSell && <Link to="/sell">{t('sell')}</Link>}
            {user && (user.role === 'admin' || user.role === 'seller' || user.sellerId) && (
              <button type="button" onClick={() => shareReferral()}>Refer a friend</button>
            )}
            <Link to="/help">{t('help')}</Link>
            {!user && <Link to="/login">{t('login')}</Link>}
            {!user && <Link to="/signup">{t('signup')}</Link>}
            {user && (
              <div className="dz-account">
                <button type="button" onClick={() => setMenu((value) => !value)}>{user.name}</button>
                {menu && (
                  <div className="dz-menu">
                    <Link to="/account">My account</Link>
                    <Link to="/account/orders">My orders {unread ? `(${unread})` : ''}</Link>
                    <Link to="/account/wishlist">Wishlist</Link>
                    {user.sellerId && <Link to="/seller">My Store</Link>}
                    {user.role === 'admin' && <Link to="/admin">Dashboard</Link>}
                    <button type="button" onClick={() => { logout(); navigate('/'); }}>Logout</button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="dz-bar">
            <Logo />
            {location.pathname === '/' && <CategoryMenu />}
            <SearchBox />
            <div className="dz-tools">
              <Link to="/cart" className="dz-cartlink" aria-label={`${t('cart')}, ${count} ${count === 1 ? 'item' : 'items'}`}>
                <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
                  <path fill="#fff" d="M4.5 5H1.3V3h4.8l1.1 5.3h23.3L27.5 25H8.5L4.5 5zm3.1 5.3 2.5 12.7h15.7l2.3-12.7H7.6z" />
                  <circle cx="10.7" cy="28" r="1.6" fill="#fff" />
                  <circle cx="25.3" cy="28" r="1.6" fill="#fff" />
                </svg>
                {count > 0 && <span className="dz-badge">{count}</span>}
              </Link>
            </div>
          </div>
        </div>
      </header>
      <main className="dz-main">
        <Outlet />
      </main>
      <footer className="dz-footer">
        <div className="dz-wrap">
          <div className="dz-footgrid">
            <div>
              <h3>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 13a8 8 0 0 1 16 0" />
                  <path d="M4 13h3v6H5a1 1 0 0 1-1-1v-5z" />
                  <path d="M20 13h-3v6h2a1 1 0 0 0 1-1v-5z" />
                </svg>
                Customer care
              </h3>
              <div className="dz-footlinks">
                <Link to="/help">Help center</Link>
                <Link to="/account/orders">How to track an order</Link>
                <Link to="/account/returns">Returns</Link>
                <Link to="/help">Contact us</Link>
              </div>
            </div>
            <div>
              <h3>
                <img className="dz-footmark" src="/chinar-footer-icon.png" alt="" width="25" height="18" aria-hidden="true" />
                Chinar
              </h3>
              <div className="dz-footlinks">
                {!hideSell && <Link to="/sell">Sell on Chinar</Link>}
                <Link to="/flash">Flash sale</Link>
                <Link to="/c/electronics">Mall electronics</Link>
              </div>
            </div>
            <div>
              <h3>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2.5" y="5.5" width="19" height="13" rx="1.5" />
                  <path d="M2.5 10h19" />
                </svg>
                Payment
              </h3>
              <div className="dz-footlinks">
                <p>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="6" width="18" height="12" rx="1.5" />
                    <circle cx="12" cy="12" r="2.2" />
                  </svg>
                  Cash on delivery
                </p>
                <p>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="3" width="8" height="18" rx="1.5" />
                    <path d="M11 18h2" />
                  </svg>
                  JazzCash
                </p>
                <p>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8h16v10H4z" />
                    <path d="M4 11h16" />
                    <path d="M8 15h3" />
                  </svg>
                  EasyPaisa
                </p>
                <p>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2.5" y="5.5" width="19" height="13" rx="1.5" />
                    <path d="M2.5 10h19" />
                    <path d="M6 14.5h4" />
                  </svg>
                  Debit and credit cards
                </p>
              </div>
            </div>
          </div>
          <div className="dz-footbar">
            <strong className="dz-footbrand">
              <img className="dz-footmark" src="/chinar-footer-icon.png" alt="" width="25" height="18" aria-hidden="true" />
              Chinar
            </strong>
            <span>© {new Date().getFullYear()} Chinar. All rights reserved.</span>
          </div>
        </div>
      </footer>
      <HelpBot products={data.products} />
      <div className="dz-toasts">
        {(data.toasts || []).map((item) => (
          <button type="button" key={item.id} className={`dz-toast ${item.tone === 'err' ? 'err' : ''}`} onClick={() => dismissToast(item.id)}>
            {item.message}
          </button>
        ))}
      </div>
      </div>
  );
}

function HelpBot({ products }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [log, setLog] = useState([{ from: 'bot', text: 'Ask about shipping, returns, payment, selling, or a product name.' }]);
  useEffect(() => {
    const root = document.documentElement;
    if (open) root.dataset.chinarHelp = 'open';
    else delete root.dataset.chinarHelp;
    return () => {
      delete root.dataset.chinarHelp;
    };
  }, [open]);
  function reply(raw) {
    const q = raw.toLowerCase();
    const product = products.find((item) => item.status === 'active' && item.title.toLowerCase().includes(q) && q.length > 2);
    let answer = 'I can help with shipping, returns, payment, vouchers, flash sales, and opening a store.';
    if (/ship|deliver/.test(q)) answer = 'Shipping is Rs. 150 in Karachi and Rs. 190 elsewhere. It is free over Rs. 2,500, or when the item says free shipping.';
    else if (/return/.test(q)) answer = 'Open My orders after delivery and request a return. Each store shows its return window.';
    else if (/pay|cod|jazz|card/.test(q)) answer = 'Checkout accepts cash on delivery, JazzCash, EasyPaisa, and card.';
    else if (/sell|store|signup/.test(q)) answer = 'Sell on Chinar opens a signup form. Enter the store, owner, phone, city, area, pickup address, payout, and a login if you are new.';
    else if (/voucher|chinar10|fayz10/.test(q)) answer = 'Try CHINAR10, WELCOME, or FREESHIP at checkout.';
    else if (/account|sign up|register/.test(q)) answer = 'Sign up asks for your name, email, phone, and address. Demo buyers who already have both can log in and shop.';
    else if (/categor/.test(q)) answer = 'Categories are on the home page, under the flash sale. Each tile opens that department.';
    else if (/flash/.test(q)) answer = 'Admin sets the flash-sale end time from the admin account.';
    else if (product) answer = `${product.title} is listed at Rs. ${product.price.toLocaleString('en-PK')}. Open the product page for options.`;
    setLog((items) => [...items, { from: 'me', text: raw }, { from: 'bot', text: answer }]);
  }
  return (
    <div className="dz-bot">
      {open && (
        <div className="dz-bot-card">
          <div className="dz-bot-head">
            <strong>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H9.2L5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z" />
              </svg>
              Chinar help
            </strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="dz-bot-log">{log.map((item, index) => <p key={index} className={item.from}>{item.text}</p>)}</div>
          <form onSubmit={(event) => { event.preventDefault(); if (!text.trim()) return; reply(text.trim()); setText(''); }}>
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Ask Chinar" aria-label="Ask Chinar" />
            <button type="submit">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                <path d="M4 12 20 5l-6 15-2.3-6.3L4 12z" />
                <path d="m11.7 13.7 8.3-8.7" />
              </svg>
              Send
            </button>
          </form>
        </div>
      )}
      <button type="button" className="dz-bot-fab" aria-label={open ? 'Close help chat' : 'Open help chat'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H9.2L5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z" />
        </svg>
        Chat
      </button>
    </div>
  );
}

export function CategoryMenu({ variant = 'bar' }) {
  const data = useDaraz();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState('');
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);
  const current = data.categories.find((item) => item.slug === hover) || data.categories[0];
  if (!current) return null;
  return (
    <div className={`dz-catdrop ${variant}`} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={`dz-catbtn ${open ? 'on' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
      >
        Categories
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="dz-mega">
          <div className="dz-mega-cats">
            {data.categories.map((category) => (
              <Link
                key={category.slug}
                to={`/c/${category.slug}`}
                className={category.slug === current.slug ? 'on' : ''}
                onMouseEnter={() => setHover(category.slug)}
                onFocus={() => setHover(category.slug)}
              >
                {category.name}
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </Link>
            ))}
          </div>
          <div className="dz-mega-subs">
            <Link to={`/c/${current.slug}`}>All {current.name}</Link>
            {current.subs.map((sub) => (
              <Link key={sub.slug} to={`/c/${current.slug}?sub=${sub.slug}`}>{sub.name}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {navIconBody(name)}
    </svg>
  );
}

function navIconBody(name) {
  switch (name) {
    case 'Dashboard':
    case 'Overview':
      return (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
        </>
      );
    case 'Products':
      return (
        <>
          <path d="M12 3.2 20.2 7.6 12 12 3.8 7.6 12 3.2z" />
          <path d="M3.8 7.6v8.8L12 20.8l8.2-4.4V7.6" />
          <path d="M12 12v8.8" />
        </>
      );
    case 'Orders':
      return (
        <>
          <rect x="6" y="3.5" width="12" height="17" rx="1.5" />
          <path d="M9 8.5h6M9 12h6M9 15.5h4" />
        </>
      );
    case 'Vouchers':
      return (
        <>
          <path d="M12.2 3.6 20.4 11.8 11.6 20.6 3.4 12.4V5.6A2 2 0 0 1 5.4 3.6h6.8z" />
          <circle cx="8.1" cy="8.1" r="1.15" fill="currentColor" stroke="none" />
        </>
      );
    case 'Messages':
      return <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H9.2L5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z" />;
    case 'Questions':
      return (
        <>
          <circle cx="12" cy="12" r="8.25" />
          <path d="M9.2 9.4a2.8 2.8 0 1 1 4.3 2.4c-.8.5-1.3 1-1.3 2" />
          <circle cx="12.2" cy="16.6" r="0.7" fill="currentColor" stroke="none" />
        </>
      );
    case 'Reviews':
      return <path d="m12 3.2 2.35 4.76 5.25.76-3.8 3.7.9 5.23L12 15.4 7.3 17.65l.9-5.23-3.8-3.7 5.25-.76L12 3.2z" />;
    case 'Finance':
      return (
        <>
          <path d="M4 19.5V4.5M4 19.5h16" />
          <path d="M7.5 15.5v-3M12 15.5V8M16.5 15.5v-5" />
        </>
      );
    case 'Store settings':
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4.2v2.2M12 17.6v2.2M4.2 12h2.2M17.6 12h2.2" />
          <path d="m6.5 6.5 1.6 1.6M15.9 15.9l1.6 1.6M17.5 6.5l-1.6 1.6M8.1 15.9l-1.6 1.6" />
        </>
      );
    case 'Sellers':
      return (
        <>
          <path d="M4 10.2 12 4.2l8 6" />
          <path d="M6 9.6V19.5h12V9.6" />
          <path d="M10 19.5v-5.2h4v5.2" />
        </>
      );
    case 'Customers':
      return (
        <>
          <circle cx="12" cy="8" r="3.1" />
          <path d="M5.5 19.2c.8-3.2 3.1-4.8 6.5-4.8s5.7 1.6 6.5 4.8" />
        </>
      );
    case 'Flash sale':
      return <path d="M13 3 5.2 13.2h5.3L9.6 21 18.8 10.2h-5.4L13 3z" />;
    case 'Campaigns':
      return (
        <>
          <path d="M5 9.5v5" />
          <path d="M5 9.5h2.2L18.5 5.2v13.6L7.2 14.5H5" />
          <path d="M7.2 14.6v2.6c0 .7.6 1.3 1.3 1.3H9" />
        </>
      );
    case 'Categories':
      return (
        <>
          <path d="m12 3.2 8.5 4.6L12 12.4 3.5 7.8 12 3.2z" />
          <path d="m3.5 12 8.5 4.6 8.5-4.6" />
          <path d="m3.5 16.2 8.5 4.6 8.5-4.6" />
        </>
      );
    case 'Help tickets':
      return (
        <>
          <path d="M4 13a8 8 0 0 1 16 0" />
          <path d="M4 13h3v6H5a1 1 0 0 1-1-1v-5z" />
          <path d="M20 13h-3v6h2a1 1 0 0 0 1-1v-5z" />
        </>
      );
    case 'Referrals':
      return (
        <>
          <circle cx="8" cy="9" r="2.2" />
          <circle cx="16" cy="9" r="2.2" />
          <path d="M4.8 16.8c.5-2.1 1.9-3.2 3.2-3.2s2.7 1.1 3.2 3.2" />
          <path d="M12.8 16.8c.5-2.1 1.9-3.2 3.2-3.2s2.7 1.1 3.2 3.2" />
        </>
      );
    case 'Back to shop':
      return (
        <>
          <path d="M19 12H5.5" />
          <path d="M10.5 6.5 5 12l5.5 5.5" />
        </>
      );
    case 'Logout':
      return (
        <>
          <path d="M10 7V5.5A1.5 1.5 0 0 1 11.5 4h7A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 10 18.5V17" />
          <path d="M4 12h9.5" />
          <path d="m10 8.5 3.5 3.5L10 15.5" />
        </>
      );
    default:
      return <circle cx="12" cy="12" r="7" />;
  }
}

export function ReferralBoard() {
  const data = useDaraz();
  const user = currentUser(data);
  const sent = referralLists(data, user?.id);
  const message = referralShareText(user, data.sellers);
  return (
    <>
      <div className="dz-desk-top">
        <h2>Refer a friend</h2>
        <button type="button" className="dz-btn" onClick={() => shareReferral()}>Copy invitation</button>
      </div>
      <p className="dz-desk-note">This is the message that gets copied, with the signup link at the end.</p>
      <p className="dz-invite-copy">{message}</p>
      <div className="dz-kpis">
        <div className="dz-kpi"><span>Sent</span><strong>{sent.length}</strong></div>
      </div>
      {sent.length === 0 && <p className="dz-desk-empty">No links copied yet.</p>}
      {sent.length > 0 && (
        <div className="dz-table-wrap">
          <table className="dz-table">
            <thead><tr><th>When</th><th>Status</th></tr></thead>
            <tbody>
              {sent.map((row) => (
                <tr key={row.id}><td>{formatWhen(row.createdAt)}</td><td>Sent</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function Desk({ title, links, children }) {
  const data = useDaraz();
  const user = currentUser(data);
  return (
    <div className="dz">
      <div className="dz-desk">
        <aside className="dz-desk-side">
          <Link to="/" className="brand">{title}</Link>
          {user?.name && <p className="dz-desk-who">{user.name}</p>}
          <nav className="dz-desk-nav">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => (isActive ? 'on' : '')}>
                <NavIcon name={link.label} />
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="dz-desk-side-foot">
            <Link to="/">
              <NavIcon name="Back to shop" />
              Back to shop
            </Link>
            <button type="button" className="dz-btn ghost" onClick={() => { logout(); window.location.href = '/login'; }}>
              <NavIcon name="Logout" />
              Logout
            </button>
          </div>
        </aside>
        <div className="dz-desk-main">
          {children}
        </div>
      </div>
      <div className="dz-toasts">
        {(data.toasts || []).map((item) => (
          <button type="button" key={item.id} className={`dz-toast ${item.tone === 'err' ? 'err' : ''}`} onClick={() => dismissToast(item.id)}>
            {item.message}
          </button>
        ))}
      </div>
    </div>
  );
}

const payoutMethodNames = ['Bank transfer', 'JazzCash', 'EasyPaisa'];

export function PayoutEditor({ payouts, onChange }) {
  const update = (index, key, value) => {
    onChange(payouts.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)));
  };
  const add = () => {
    const method = payoutMethodNames.find((name) => !payouts.some((item) => item.method === name)) || payoutMethodNames[0];
    onChange([...payouts, { method, account: '' }]);
  };
  return (
    <div className="dz-payouts">
      {payouts.map((item, index) => (
        <div className="dz-payout-row" key={`${item.method}-${index}`}>
          <label className="dz-field">Payout
            <select value={item.method} onChange={(event) => update(index, 'method', event.target.value)}>
              {payoutMethodNames.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="dz-field">Account or wallet
            <input className="dz-grow" value={item.account} autoComplete="off" onChange={(event) => update(index, 'account', event.target.value)} />
          </label>
          {payouts.length > 1 && (
            <button type="button" className="dz-btn ghost" onClick={() => onChange(payouts.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
          )}
        </div>
      ))}
      <button type="button" className="dz-btn ghost" onClick={add}>Add payout</button>
    </div>
  );
}

export function lineView(data, line) {
  const product = findProduct(data, line.productId);
  return {
    product,
    price: product ? product.price + (line.variantDelta || 0) : 0,
    title: product?.title || 'Unavailable',
    image: product?.images?.[0],
    sellerId: product?.sellerId,
    freeShipping: !!product?.freeShipping,
  };
}
