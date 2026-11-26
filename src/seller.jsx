import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  answerQuestion,
  currentUser,
  fileToJpeg,
  findProduct,
  formatWhen,
  money,
  replyReview,
  saveProduct,
  normalizePayouts,
  referralLists,
  saveStore,
  saveVoucher,
  sellerPayouts,
  sendSellerReply,
  setItemStatus,
  setProductStatus,
  useDaraz,
} from './store';
import { Desk, Img, PayoutEditor, ReferralBoard, Stars, payLabel, statusLabel, useTitle } from './ui';

const links = [
  { to: '/seller', label: 'Dashboard', end: true },
  { to: '/seller/referrals', label: 'Referrals' },
  { to: '/seller/products', label: 'Products' },
  { to: '/seller/orders', label: 'Orders' },
  { to: '/seller/vouchers', label: 'Vouchers' },
  { to: '/seller/inbox', label: 'Messages' },
  { to: '/seller/questions', label: 'Questions' },
  { to: '/seller/reviews', label: 'Reviews' },
  { to: '/seller/finance', label: 'Finance' },
  { to: '/seller/store', label: 'Store settings' },
];

function Guard({ children }) {
  const data = useDaraz();
  const user = currentUser(data);
  if (!user) return <Navigate to="/login?next=/seller" replace />;
  if (!user.sellerId) return <Navigate to="/sell" replace />;
  const seller = data.sellers.find((item) => item.id === user.sellerId);
  return (
    <Desk title="Chinar Seller Center" links={links}>
      {seller?.status !== 'active' && <div className="dz-note bad">This store is suspended. You can read orders, but new products stay hidden until admin restores the store.</div>}
      {children}
    </Desk>
  );
}

function mine(data) {
  const user = currentUser(data);
  if (!user?.sellerId) return [];
  return data.products.filter((product) => product.sellerId === user.sellerId && product.status !== 'deleted');
}

function sellerOrders(data) {
  const user = currentUser(data);
  if (!user?.sellerId) return [];
  return data.orders
    .map((order) => ({ ...order, items: order.items.filter((item) => item.sellerId === user.sellerId) }))
    .filter((order) => order.items.length);
}

function weekOf(orders) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const start = day.getTime();
    const count = orders.filter((order) => order.createdAt >= start && order.createdAt < start + 86400000).length;
    return {
      start,
      count,
      label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
    };
  });
}

export function SellerHome() {
  const data = useDaraz();
  useTitle('Seller Center');
  const products = mine(data);
  const orders = sellerOrders(data);
  const items = orders.flatMap((order) => order.items);
  const toShip = items.filter((item) => item.status === 'pending' || item.status === 'to_ship').length;
  const revenue = items.filter((item) => item.status === 'delivered').reduce((sum, item) => sum + item.price * item.qty, 0);
  const days = weekOf(orders);
  const max = Math.max(...days.map((day) => day.count), 1);
  const questions = data.questions.filter((question) => products.some((product) => product.id === question.productId) && !question.answer);
  const recent = [...orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const chartLabel = `Orders this week. ${days.map((day) => `${day.label} ${day.count}`).join(', ')}`;
  return (
    <Guard>
      <h2>Dashboard</h2>
      <div className="dz-kpis">
        <div className="dz-kpi"><span>Delivered revenue</span><strong>{money(revenue)}</strong></div>
        <div className="dz-kpi"><span>To pack</span><strong>{toShip}</strong></div>
        <div className="dz-kpi"><span>Live products</span><strong>{products.filter((product) => product.status === 'active').length}</strong></div>
        <div className="dz-kpi"><span>Waiting questions</span><strong>{questions.length}</strong></div>
        <div className="dz-kpi"><span>Referrals sent</span><strong>{referralLists(data, currentUser(data)?.id).length}</strong></div>
      </div>
      <h2>Orders this week</h2>
      <div className="dz-chart" role="img" aria-label={chartLabel}>
        {days.map((day) => (
          <div className="dz-chart-col" key={day.start}>
            <span className="dz-chart-count">{day.count}</span>
            <div className="dz-chart-track">
              <div
                className={day.count ? 'dz-chart-bar' : 'dz-chart-bar is-zero'}
                style={day.count ? { height: `${(day.count / max) * 100}%` } : undefined}
              />
            </div>
            <span className="dz-chart-day">{day.label}</span>
          </div>
        ))}
      </div>
      <div className="dz-desk-top">
        <h2>Recent orders</h2>
        <div className="dz-inline">
          <Link className="dz-btn" to="/seller/orders">Open orders</Link>
          <Link className="dz-btn ghost" to="/seller/products/new">Add product</Link>
          {questions.length > 0 && <Link className="dz-btn ghost" to="/seller/questions">Answer questions</Link>}
        </div>
      </div>
      <div className="dz-table-wrap">
        <table className="dz-table">
          <thead><tr><th>Order</th><th>Buyer</th><th>When</th><th>Items</th></tr></thead>
          <tbody>
            {recent.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.address?.name}</td>
                <td>{formatWhen(order.createdAt)}</td>
                <td>{order.items.map((item) => `${item.title} (${statusLabel(item.status)})`).join(', ')}</td>
              </tr>
            ))}
            {recent.length === 0 && <tr><td colSpan={4}>No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Guard>
  );
}

export function SellerReferrals() {
  useTitle('Referrals');
  return (
    <Guard>
      <ReferralBoard />
    </Guard>
  );
}

export function SellerProducts() {
  const data = useDaraz();
  useTitle('Products');
  const products = mine(data);
  return (
    <Guard>
      <div className="dz-desk-top">
        <h2>Products</h2>
        <Link className="dz-btn" to="/seller/products/new">Add product</Link>
      </div>
      <div className="dz-table-wrap">
      <table className="dz-table">
        <thead>
          <tr><th>Product</th><th className="num">Price</th><th className="num">Stock</th><th className="num">Sold</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="dz-inline"><Img src={product.images[0]} alt="" />{product.title}</td>
              <td className="num">{money(product.price)}</td>
              <td className="num">{product.stock}</td>
              <td className="num">{product.sold}</td>
              <td>{product.status}</td>
              <td className="dz-inline">
                <Link to={`/seller/products/${product.id}`}>Edit</Link>
                {product.status === 'active' ? (
                  <button type="button" className="dz-btn ghost" onClick={() => setProductStatus(product.id, 'hidden')}>Hide</button>
                ) : (
                  <button type="button" className="dz-btn ghost" onClick={() => setProductStatus(product.id, 'active')}>Show</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </Guard>
  );
}

function parseGroup(name, text) {
  const values = text.split(',').map((part) => part.trim()).filter(Boolean).map((part) => {
    const [label, delta] = part.split('|');
    return { label: label.trim(), delta: Number(delta) || 0 };
  });
  if (!name.trim() || !values.length) return null;
  return { name: name.trim(), values };
}

const emptyForm = {
  title: '', brand: '', category: 'electronics', sub: '', price: '', was: '', stock: 10,
  description: '', warranty: '14-day return on unused items.',
  freeShipping: false, cod: true, mall: false, flash: false,
  images: [], group1: '', values1: '', group2: '', values2: '',
};

export function SellerProductForm() {
  const { id } = useParams();
  const data = useDaraz();
  const navigate = useNavigate();
  const existing = id && id !== 'new' ? findProduct(data, id) : null;
  const user = currentUser(data);
  useTitle(existing ? 'Edit product' : 'New product');
  const [form, setForm] = useState(() => {
    if (!existing) return { ...emptyForm, category: data.categories[0]?.slug || 'electronics' };
    return {
      ...emptyForm,
      ...existing,
      price: existing.price,
      was: existing.was,
      images: existing.images,
      group1: existing.optionGroups[0]?.name || '',
      values1: (existing.optionGroups[0]?.values || []).map((value) => (value.delta ? `${value.label}|${value.delta}` : value.label)).join(', '),
      group2: existing.optionGroups[1]?.name || '',
      values2: (existing.optionGroups[1]?.values || []).map((value) => (value.delta ? `${value.label}|${value.delta}` : value.label)).join(', '),
    };
  });
  if (existing && existing.sellerId !== user?.sellerId) return <Navigate to="/seller/products" replace />;
  const cat = data.categories.find((item) => item.slug === form.category);
  const wasN = Number(form.was) || 0;
  const priceN = Number(form.price) || 0;
  const discountShown = wasN > priceN ? String(Math.round((1 - priceN / wasN) * 100)) : '';
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          const optionGroups = [parseGroup(form.group1, form.values1), parseGroup(form.group2, form.values2)].filter(Boolean);
          const saved = saveProduct({
            ...existing,
            ...form,
            optionGroups,
            images: form.images,
          });
          if (saved) navigate('/seller/products');
        }}
      >
        <h2>{existing ? 'Edit product' : 'Add product'}</h2>
        <label className="dz-field">Title<input className="dz-grow" value={form.title} onChange={(event) => set('title', event.target.value)} /></label>
        <div className="dz-form-grid">
          <label className="dz-field">Brand<input value={form.brand} onChange={(event) => set('brand', event.target.value)} /></label>
          <label className="dz-field">Price<input type="number" value={form.price} onChange={(event) => set('price', event.target.value)} /></label>
          <label className="dz-field">Was price<input type="number" value={form.was} onChange={(event) => set('was', event.target.value)} /></label>
          <label className="dz-field">Discount %
            <input type="number" min="0" max="90" value={discountShown} placeholder="0" onChange={(event) => {
              const discount = Math.max(0, Math.min(90, Number(event.target.value) || 0));
              setForm((prev) => {
                const original = Number(prev.was) > Number(prev.price) ? Number(prev.was) : (Number(prev.was) || Number(prev.price) || 0);
                if (!original) return prev;
                return { ...prev, was: original, price: Math.max(1, Math.round(original * (1 - discount / 100))) };
              });
            }} />
          </label>
          <label className="dz-field">Stock<input type="number" value={form.stock} onChange={(event) => set('stock', event.target.value)} /></label>
          <label className="dz-field">Category
            <select value={form.category} onChange={(event) => set('category', event.target.value)}>
              {data.categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </label>
          <label className="dz-field">Subcategory
            <select value={form.sub} onChange={(event) => set('sub', event.target.value)}>
              <option value="">None</option>
              {(cat?.subs || []).map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <label className="dz-field">Description<textarea className="dz-grow" rows={4} value={form.description} onChange={(event) => set('description', event.target.value)} /></label>
        <label className="dz-field">Photos
          <input className="dz-grow" value={form.images.filter((src) => !src.startsWith('data:')).join('\n')} onChange={(event) => set('images', [...form.images.filter((src) => src.startsWith('data:')), ...event.target.value.split('\n').map((line) => line.trim()).filter(Boolean)])} placeholder="One image URL per line" />
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={async (event) => {
            const input = event.target;
            const files = [...input.files].slice(0, 4);
            const urls = [];
            for (const file of files) urls.push(await fileToJpeg(file));
            input.value = '';
            setForm((prev) => ({ ...prev, images: [...prev.images, ...urls].slice(0, 4) }));
          }}
        />
        <div className="dz-inline dz-photo-row">
          {form.images.map((src, index) => (
            <span className="dz-photo-pick" key={`${index}-${src.slice(0, 32)}`}>
              <Img src={src} alt="" />
              <button type="button" className="dz-photo-x" aria-label={`Remove photo ${index + 1}`} onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, imageIndex) => imageIndex !== index) }))}>
                <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                  <path d="M2.2 2.2l7.6 7.6M9.8 2.2l-7.6 7.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          ))}
        </div>
        <p>Options: name, then values separated by commas. Add a price increase as Label|500.</p>
        <div className="dz-form-grid">
          <label className="dz-field">Option name<input value={form.group1} onChange={(event) => set('group1', event.target.value)} placeholder="Color Family" /></label>
          <label className="dz-field">Values<input value={form.values1} onChange={(event) => set('values1', event.target.value)} placeholder="Black, White" /></label>
          <label className="dz-field">Second option<input value={form.group2} onChange={(event) => set('group2', event.target.value)} placeholder="Size" /></label>
          <label className="dz-field">Values<input value={form.values2} onChange={(event) => set('values2', event.target.value)} placeholder="128GB, 256GB|20000" /></label>
        </div>
        <div className="dz-desk-checks">
          <label className="dz-check"><input type="checkbox" checked={!!form.freeShipping} onChange={(event) => set('freeShipping', event.target.checked)} /> Free shipping</label>
          <label className="dz-check"><input type="checkbox" checked={form.cod !== false} onChange={(event) => set('cod', event.target.checked)} /> Cash on delivery</label>
          <label className="dz-check"><input type="checkbox" checked={!!form.flash} onChange={(event) => set('flash', event.target.checked)} /> Flash sale</label>
        </div>
        <button className="dz-btn" type="submit">Publish</button>
      </form>
    </Guard>
  );
}

const nextStatus = {
  pending: [['to_ship', 'Accept'], ['cancelled', 'Cancel']],
  to_ship: [['shipped', 'Mark shipped'], ['cancelled', 'Cancel']],
  shipped: [['delivered', 'Mark delivered']],
  return_requested: [['returned', 'Accept return'], ['delivered', 'Decline return']],
};

export function SellerOrders() {
  const data = useDaraz();
  useTitle('Orders');
  const orders = sellerOrders(data);
  return (
    <Guard>
      <h2>Orders</h2>
      {orders.map((order) => (
        <section key={order.id} className="dz-desk-card">
          <header className="dz-desk-meta">
            <strong>{order.id}</strong>
            <span>{formatWhen(order.createdAt)}</span>
            <span>{order.address.name}, {order.address.city}</span>
            <span>{payLabel(order.payment.method)}</span>
          </header>
          {order.items.map((item) => (
            <div key={item.id} className="dz-order-line">
              <Img src={item.image} alt="" />
              <div>
                <div>{item.title}</div>
                <div className="dz-desk-muted">Qty {item.qty}, {money(item.price)}</div>
                <div>{statusLabel(item.status)}</div>
                {item.returnReason && <div>Return reason: {item.returnReason}</div>}
              </div>
              <div className="dz-inline">
                {(nextStatus[item.status] || []).map(([status, label]) => (
                  <button type="button" key={status} className="dz-btn ghost" onClick={() => setItemStatus(order.id, item.id, status)}>{label}</button>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
      {orders.length === 0 && <p className="dz-desk-empty">No orders yet.</p>}
    </Guard>
  );
}

export function SellerVouchers() {
  const data = useDaraz();
  const user = currentUser(data);
  useTitle('Vouchers');
  const [form, setForm] = useState({ code: '', type: 'percent', amount: 10, min: 1000, cap: 500, expires: new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10) });
  const list = data.vouchers.filter((voucher) => voucher.sellerId === user?.sellerId);
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          saveVoucher({ ...form, expires: new Date(form.expires).getTime() });
        }}
      >
        <h2>New store voucher</h2>
        <div className="dz-form-grid">
          <label className="dz-field">Code<input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
          <label className="dz-field">Type
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="percent">Percent</option>
              <option value="flat">Flat rupees</option>
              <option value="ship">Shipping waiver</option>
            </select>
          </label>
          <label className="dz-field">Amount<input type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
          <label className="dz-field">Minimum<input type="number" value={form.min} onChange={(event) => setForm({ ...form, min: event.target.value })} /></label>
          <label className="dz-field">Cap<input type="number" value={form.cap} onChange={(event) => setForm({ ...form, cap: event.target.value })} /></label>
          <label className="dz-field">Expires<input type="date" value={form.expires} onChange={(event) => setForm({ ...form, expires: event.target.value })} /></label>
        </div>
        <button className="dz-btn" type="submit">Save voucher</button>
      </form>
      <div className="dz-table-wrap">
        <table className="dz-table">
          <thead><tr><th>Code</th><th>Offer</th><th className="num">Min</th></tr></thead>
          <tbody>
            {list.map((voucher) => (
              <tr key={voucher.code}><td>{voucher.code}</td><td>{voucher.type} {voucher.amount}</td><td className="num">{money(voucher.min)}</td></tr>
            ))}
            {list.length === 0 && <tr><td colSpan={3}>No store vouchers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Guard>
  );
}

export function SellerInbox() {
  const data = useDaraz();
  const user = currentUser(data);
  useTitle('Messages');
  const messages = data.messages.filter((message) => message.sellerId && message.sellerId === user?.sellerId);
  const buyers = [...new Set(messages.map((message) => message.userId))];
  const [buyerId, setBuyerId] = useState(buyers[0] || '');
  const [text, setText] = useState('');
  const active = buyerId || buyers[0];
  return (
    <Guard>
      <h2>Messages</h2>
      <div className="dz-inline">
        {buyers.map((id) => (
          <button type="button" key={id} className={`dz-btn ${active === id ? '' : 'ghost'}`} onClick={() => setBuyerId(id)}>
            {data.users.find((person) => person.id === id)?.name || 'Buyer'}
          </button>
        ))}
      </div>
      <section className="dz-desk-card">
        {messages.filter((message) => message.userId === active).map((message) => (
          <div key={message.id} className={message.from === 'seller' ? 'dz-thread mine' : 'dz-thread'}>
            <strong>{message.from === 'seller' ? 'You' : message.userName}</strong>
            <p>{message.text}</p>
          </div>
        ))}
        {active && (
          <form
            className="dz-compose"
            onSubmit={(event) => {
              event.preventDefault();
              sendSellerReply(active, text);
              setText('');
            }}
          >
            <input className="dz-grow" value={text} onChange={(event) => setText(event.target.value)} aria-label="Reply" />
            <button className="dz-btn" type="submit">Reply</button>
          </form>
        )}
        {buyers.length === 0 && <p className="dz-desk-empty">No messages yet. Buyers write from a product page.</p>}
      </section>
    </Guard>
  );
}

export function SellerQuestions() {
  const data = useDaraz();
  const user = currentUser(data);
  useTitle('Questions');
  const products = mine(data);
  const questions = data.questions.filter((question) => products.some((product) => product.id === question.productId));
  const [drafts, setDrafts] = useState({});
  return (
    <Guard>
      <h2>Questions</h2>
      {questions.map((question) => {
        const product = findProduct(data, question.productId);
        const value = drafts[question.id] ?? question.answer;
        return (
          <form
            key={question.id}
            className="dz-desk-card"
            onSubmit={(event) => {
              event.preventDefault();
              answerQuestion(question.id, drafts[question.id] ?? question.answer);
            }}
          >
            <h3 className="dz-desk-product">{product?.title}</h3>
            <p className="dz-desk-ask">{question.text}</p>
            <div className="dz-replybox">
              <span>{value ? 'Answer' : 'Your answer'}</span>
              <div className="dz-compose">
                <textarea className="dz-grow" rows={3} value={value} aria-label={`Answer for ${product?.title || 'this product'}`} onChange={(event) => setDrafts({ ...drafts, [question.id]: event.target.value })} />
                <button className="dz-btn" type="submit">Save answer</button>
              </div>
            </div>
          </form>
        );
      })}
      {questions.length === 0 && <p className="dz-desk-empty">No questions yet.</p>}
    </Guard>
  );
}

export function SellerReviews() {
  const data = useDaraz();
  useTitle('Reviews');
  const products = mine(data);
  const reviews = data.reviews.filter((review) => products.some((product) => product.id === review.productId));
  const [drafts, setDrafts] = useState({});
  return (
    <Guard>
      <h2>Reviews</h2>
      {reviews.map((review) => {
        const product = findProduct(data, review.productId);
        const value = drafts[review.id] ?? review.reply;
        return (
          <form
            key={review.id}
            className="dz-desk-card"
            onSubmit={(event) => {
              event.preventDefault();
              replyReview(review.id, drafts[review.id] ?? review.reply);
            }}
          >
            <header className="dz-desk-meta">
              <strong>{review.userName}</strong>
              <Stars value={review.rating} />
              <time dateTime={new Date(review.createdAt).toISOString()}>{formatWhen(review.createdAt)}</time>
            </header>
            {product?.title && <p className="dz-desk-product">{product.title}</p>}
            <p>{review.text}</p>
            <div className="dz-replybox">
              <span>{value ? 'Store reply' : 'Write a reply'}</span>
              <div className="dz-compose">
                <textarea className="dz-grow" rows={3} value={value} aria-label={`Reply to ${review.userName}`} onChange={(event) => setDrafts({ ...drafts, [review.id]: event.target.value })} />
                <button className="dz-btn" type="submit">Reply</button>
              </div>
            </div>
          </form>
        );
      })}
      {reviews.length === 0 && <p className="dz-desk-empty">No reviews yet.</p>}
    </Guard>
  );
}

export function SellerFinance() {
  const data = useDaraz();
  useTitle('Finance');
  const orders = sellerOrders(data);
  const items = orders.flatMap((order) => order.items.map((item) => ({ ...item, payment: order.payment, createdAt: order.createdAt, orderId: order.id })));
  const delivered = items.filter((item) => item.status === 'delivered');
  const cod = delivered.filter((item) => item.payment.method === 'cod').reduce((sum, item) => sum + item.price * item.qty, 0);
  const paid = delivered.filter((item) => item.payment.method !== 'cod').reduce((sum, item) => sum + item.price * item.qty, 0);
  return (
    <Guard>
      <h2>Finance</h2>
      <div className="dz-kpis dz-kpis-3">
        <div className="dz-kpi"><span>Prepaid delivered</span><strong>{money(paid)}</strong></div>
        <div className="dz-kpi"><span>Cash on delivery</span><strong>{money(cod)}</strong></div>
        <div className="dz-kpi"><span>Open items</span><strong>{items.filter((item) => !['delivered', 'cancelled', 'returned'].includes(item.status)).length}</strong></div>
      </div>
      <p className="dz-desk-note">Totals come from orders in this browser. Nothing is paid out.</p>
      <div className="dz-table-wrap">
        <table className="dz-table">
          <thead><tr><th>Order</th><th>Item</th><th>Status</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}><td>{item.orderId}</td><td>{item.title}</td><td>{statusLabel(item.status)}</td><td className="num">{money(item.price * item.qty)}</td></tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4}>No order lines yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Guard>
  );
}

export function SellerStore() {
  const data = useDaraz();
  const user = currentUser(data);
  const seller = data.sellers.find((item) => item.id === user?.sellerId) || {
    name: '', description: '', city: 'Karachi', banner: '', logo: '', slug: 'store',
  };
  useTitle('Store settings');
  const [form, setForm] = useState({
    name: seller.name,
    description: seller.description,
    city: seller.city,
    banner: seller.banner,
    logo: seller.logo,
    payouts: sellerPayouts(seller),
  });
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          const untouched = form.payouts.length === 1 && !String(form.payouts[0].account || '').trim() && !seller.payout && !seller.payouts;
          if (untouched) {
            const { payouts, ...profile } = form;
            saveStore(profile);
            return;
          }
          const payouts = normalizePayouts(form.payouts);
          if (!payouts) return;
          saveStore({
            ...form,
            payouts,
            payout: payouts[0].method,
            payoutAccount: payouts[0].account,
          });
        }}
      >
        <h2>Store profile</h2>
        <p>Public page: <Link to={`/store/${seller.slug}`}>/store/{seller.slug}</Link></p>
        <label className="dz-field">Name<input className="dz-grow" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label className="dz-field">City<input className="dz-grow" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
        <label className="dz-field">Description<textarea className="dz-grow" rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label className="dz-field">Banner image URL<input className="dz-grow" value={form.banner} onChange={(event) => setForm({ ...form, banner: event.target.value })} /></label>
        <label className="dz-field">Logo image URL<input className="dz-grow" value={form.logo} onChange={(event) => setForm({ ...form, logo: event.target.value })} /></label>
        <h2>Payouts</h2>
        <p className="dz-desk-note">Add a bank account, JazzCash, EasyPaisa, or more than one. Each row needs an account.</p>
        <PayoutEditor payouts={form.payouts} onChange={(payouts) => setForm({ ...form, payouts })} />
        <button className="dz-btn" type="submit">Save store</button>
      </form>
    </Guard>
  );
}
