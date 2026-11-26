import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  currentUser,
  deleteBanner,
  formatWhen,
  money,
  referralLists,
  resetDemo,
  saveBanner,
  saveCategory,
  saveVoucher,
  setFeatured,
  setFlash,
  setFlashEnds,
  setProductStatus,
  setSellerStatus,
  setTicketStatus,
  setUserBanned,
  setVoucherActive,
  useDaraz,
} from './store';
import { Desk, Img, ReferralBoard, payLabel, statusLabel, useTitle } from './ui';

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/referrals', label: 'Referrals' },
  { to: '/admin/sellers', label: 'Sellers' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/flash', label: 'Flash sale' },
  { to: '/admin/campaigns', label: 'Campaigns' },
  { to: '/admin/vouchers', label: 'Vouchers' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/tickets', label: 'Help tickets' },
];

function Guard({ children }) {
  const data = useDaraz();
  const user = currentUser(data);
  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return <Desk title="Chinar Admin" links={links}>{children}</Desk>;
}

export function AdminHome() {
  const data = useDaraz();
  useTitle('Admin');
  const gmv = data.orders.reduce((sum, order) => sum + order.total, 0);
  const recent = [...data.orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const openTickets = (data.tickets || []).filter((ticket) => ticket.status === 'open').length;
  const onSale = data.products.filter((product) => product.flash && product.status === 'active').length;
  return (
    <Guard>
      <h2>Overview</h2>
      <div className="dz-kpis">
        <div className="dz-kpi"><span>Orders</span><strong>{data.orders.length}</strong></div>
        <div className="dz-kpi"><span>Order value</span><strong>{money(gmv)}</strong></div>
        <div className="dz-kpi"><span>Sellers</span><strong>{data.sellers.length}</strong></div>
        <div className="dz-kpi"><span>Live products</span><strong>{data.products.filter((product) => product.status === 'active').length}</strong></div>
        <div className="dz-kpi"><span>Buyers</span><strong>{data.users.filter((user) => user.role === 'buyer').length}</strong></div>
        <div className="dz-kpi"><span>Open tickets</span><strong>{openTickets}</strong></div>
        <div className="dz-kpi"><span>In flash sale</span><strong>{onSale}</strong></div>
        <div className="dz-kpi"><span>Hidden products</span><strong>{data.products.filter((product) => product.status !== 'active').length}</strong></div>
        <div className="dz-kpi"><span>Referrals sent</span><strong>{referralLists(data, currentUser(data)?.id).length}</strong></div>
      </div>
      <div className="dz-desk-top">
        <h2>Recent orders</h2>
        <div className="dz-inline">
          <Link className="dz-btn" to="/admin/orders">All orders</Link>
          <Link className="dz-btn ghost" to="/admin/flash">Flash sale</Link>
          <Link className="dz-btn ghost" to="/admin/sellers">Sellers</Link>
        </div>
      </div>
      <div className="dz-table-wrap">
        <table className="dz-table">
          <thead><tr><th>Order</th><th>Buyer</th><th>When</th><th className="num">Total</th><th>Status</th></tr></thead>
          <tbody>
            {recent.map((order) => {
              const buyer = data.users.find((user) => user.id === order.userId);
              return (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{buyer?.name}</td>
                  <td>{formatWhen(order.createdAt)}</td>
                  <td className="num">{money(order.total)}</td>
                  <td>{order.items.map((item) => statusLabel(item.status)).join(', ')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="dz-desk-restore">
        <button type="button" className="dz-btn ghost" onClick={() => resetDemo()}>Restore the original five stores and catalogue</button>
      </p>
    </Guard>
  );
}

export function AdminReferrals() {
  useTitle('Referrals');
  return (
    <Guard>
      <ReferralBoard />
    </Guard>
  );
}

export function AdminSellers() {
  const data = useDaraz();
  useTitle('Sellers');
  return (
    <Guard>
      <h2>Sellers</h2>
      <div className="dz-table-wrap">
      <table className="dz-table">
        <thead><tr><th>Store</th><th>Owner</th><th>City</th><th className="num">Products</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {data.sellers.map((seller) => (
            <tr key={seller.id}>
              <td><Link to={`/store/${seller.slug}`}>{seller.name}</Link></td>
              <td>{seller.owner}</td>
              <td>{seller.city}</td>
              <td className="num">{data.products.filter((product) => product.sellerId === seller.id && product.status === 'active').length}</td>
              <td>{seller.status}</td>
              <td>
                {seller.status === 'active' ? (
                  <button type="button" className="dz-btn ghost" onClick={() => setSellerStatus(seller.id, 'suspended')}>Suspend</button>
                ) : (
                  <button type="button" className="dz-btn" onClick={() => setSellerStatus(seller.id, 'active')}>Restore</button>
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

export function AdminProducts() {
  const data = useDaraz();
  const [q, setQ] = useState('');
  useTitle('Products');
  const list = data.products.filter((product) => product.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <Guard>
      <div className="dz-desk-head">
        <h2>Products</h2>
        <input className="dz-desk-search" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search products" aria-label="Search products" />
      </div>
      <div className="dz-table-wrap">
      <table className="dz-table">
        <thead><tr><th></th><th>Title</th><th>Store</th><th className="num">Price</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {list.map((product) => {
            const seller = data.sellers.find((item) => item.id === product.sellerId);
            return (
              <tr key={product.id}>
                <td><Img src={product.images[0]} alt="" /></td>
                <td><Link to={`/p/${product.id}`}>{product.title}</Link></td>
                <td>{seller?.name}</td>
                <td className="num">{money(product.price)}</td>
                <td>{product.status}{product.featured ? ', featured' : ''}</td>
                <td className="dz-inline">
                  <button type="button" className="dz-btn ghost" onClick={() => setFeatured(product.id, !product.featured)}>{product.featured ? 'Unfeature' : 'Feature'}</button>
                  <button type="button" className="dz-btn ghost" onClick={() => setProductStatus(product.id, product.status === 'active' ? 'hidden' : 'active')}>
                    {product.status === 'active' ? 'Hide' : 'Show'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </Guard>
  );
}

export function AdminOrders() {
  const data = useDaraz();
  useTitle('Orders');
  return (
    <Guard>
      <h2>Orders</h2>
      <div className="dz-table-wrap">
        <table className="dz-table">
          <thead><tr><th>Order</th><th>Buyer</th><th>When</th><th>Payment</th><th className="num">Total</th><th>Items</th></tr></thead>
          <tbody>
            {data.orders.map((order) => {
              const buyer = data.users.find((user) => user.id === order.userId);
              return (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{buyer?.name}</td>
                  <td>{formatWhen(order.createdAt)}</td>
                  <td>{payLabel(order.payment.method)}</td>
                  <td className="num">{money(order.total)}</td>
                  <td>{order.items.map((item) => `${item.title} (${statusLabel(item.status)})`).join(', ')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Guard>
  );
}

export function AdminCustomers() {
  const data = useDaraz();
  useTitle('Customers');
  const people = data.users.filter((user) => user.role !== 'admin');
  return (
    <Guard>
      <h2>Customers</h2>
      <div className="dz-table-wrap">
      <table className="dz-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td>{person.name}</td>
              <td>{person.email}</td>
              <td>{person.role}{person.banned ? ', closed' : ''}</td>
              <td>
                <button type="button" className="dz-btn ghost" onClick={() => setUserBanned(person.id, !person.banned)}>
                  {person.banned ? 'Reopen' : 'Close account'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </Guard>
  );
}

export function AdminCampaigns() {
  const data = useDaraz();
  useTitle('Campaigns');
  const blank = { id: '', kicker: '', title: '', sub: '', cta: 'Shop now', href: '/', tone: 'teal', image: '' };
  const [form, setForm] = useState(blank);
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          saveBanner(form);
          setForm(blank);
        }}
      >
        <h2>{form.id ? 'Edit banner' : 'New banner'}</h2>
        <div className="dz-form-grid">
          <label className="dz-field">Kicker<input value={form.kicker} onChange={(event) => setForm({ ...form, kicker: event.target.value })} /></label>
          <label className="dz-field">Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label className="dz-field full">Line<input value={form.sub} onChange={(event) => setForm({ ...form, sub: event.target.value })} /></label>
          <label className="dz-field">Button<input value={form.cta} onChange={(event) => setForm({ ...form, cta: event.target.value })} /></label>
          <label className="dz-field">Link<input value={form.href} onChange={(event) => setForm({ ...form, href: event.target.value })} /></label>
          <label className="dz-field">Tone
            <select value={form.tone} onChange={(event) => setForm({ ...form, tone: event.target.value })}>
              {['teal', 'sand', 'clay', 'green'].map((tone) => <option key={tone}>{tone}</option>)}
            </select>
          </label>
          <label className="dz-field">Image URL<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} /></label>
        </div>
        <button className="dz-btn" type="submit">Save campaign</button>
      </form>
      <ul className="dz-desk-list">
        {data.banners.map((banner) => (
          <li key={banner.id}>
            <div>
              <strong>{banner.title}</strong>
              {banner.sub && <p className="dz-desk-muted">{banner.sub}</p>}
            </div>
            <div className="dz-inline">
              <button type="button" className="dz-btn ghost" onClick={() => setForm(banner)}>Edit</button>
              <button type="button" className="dz-btn ghost" onClick={() => deleteBanner(banner.id)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function AdminVouchers() {
  const data = useDaraz();
  useTitle('Vouchers');
  const [form, setForm] = useState({ code: '', type: 'percent', amount: 10, min: 0, cap: 1000, sellerId: '', expires: new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10) });
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          saveVoucher({ ...form, sellerId: form.sellerId || null, expires: new Date(form.expires).getTime() });
        }}
      >
        <h2>Platform voucher</h2>
        <div className="dz-form-grid">
          <label className="dz-field">Code<input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></label>
          <label className="dz-field">Type
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="percent">Percent</option>
              <option value="flat">Flat</option>
              <option value="ship">Shipping</option>
            </select>
          </label>
          <label className="dz-field">Amount<input type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
          <label className="dz-field">Minimum<input type="number" value={form.min} onChange={(event) => setForm({ ...form, min: event.target.value })} /></label>
          <label className="dz-field">Store
            <select value={form.sellerId} onChange={(event) => setForm({ ...form, sellerId: event.target.value })}>
              <option value="">All stores</option>
              {data.sellers.map((seller) => <option key={seller.id} value={seller.id}>{seller.name}</option>)}
            </select>
          </label>
          <label className="dz-field">Expires<input type="date" value={form.expires} onChange={(event) => setForm({ ...form, expires: event.target.value })} /></label>
        </div>
        <button className="dz-btn" type="submit">Save</button>
      </form>
      <div className="dz-table-wrap">
      <table className="dz-table">
        <thead><tr><th>Code</th><th>Rule</th><th>Store</th><th></th></tr></thead>
        <tbody>
          {data.vouchers.map((voucher) => (
            <tr key={voucher.code}>
              <td>{voucher.code}</td>
              <td>{voucher.type} {voucher.amount}</td>
              <td>{voucher.sellerId ? data.sellers.find((seller) => seller.id === voucher.sellerId)?.name : 'All'}</td>
              <td>
                <button type="button" className="dz-btn ghost" onClick={() => setVoucherActive(voucher.code, !voucher.active)}>{voucher.active ? 'Disable' : 'Enable'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </Guard>
  );
}

export function AdminCategories() {
  const data = useDaraz();
  useTitle('Categories');
  const [form, setForm] = useState({ slug: '', name: '', subs: '' });
  return (
    <Guard>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          saveCategory({
            slug: form.slug || form.name,
            name: form.name,
            subs: form.subs.split(',').map((item) => item.trim()).filter(Boolean).map((name) => ({
              slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name,
            })),
          });
          setForm({ slug: '', name: '', subs: '' });
        }}
      >
        <h2>Add or rename a category</h2>
        <div className="dz-form-grid">
          <label className="dz-field">Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label className="dz-field">Slug<input value={form.slug} placeholder="Leave blank to generate" onChange={(event) => setForm({ ...form, slug: event.target.value })} /></label>
          <label className="dz-field full">Subcategories<input value={form.subs} placeholder="Comma separated" onChange={(event) => setForm({ ...form, subs: event.target.value })} /></label>
        </div>
        <button className="dz-btn" type="submit">Save category</button>
      </form>
      <ul className="dz-desk-list">
        {data.categories.map((category) => (
          <li key={category.slug}>
            <div>
              <strong>{category.name}</strong>
              <ul className="dz-desk-subs">
                {category.subs.map((sub) => <li key={sub.slug}>{sub.name}</li>)}
              </ul>
            </div>
            <button type="button" className="dz-btn ghost" onClick={() => setForm({ slug: category.slug, name: category.name, subs: category.subs.map((sub) => sub.name).join(', ') })}>Edit</button>
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function AdminFlash() {
  const data = useDaraz();
  const [q, setQ] = useState('');
  const end = new Date(data.flashEnds);
  const local = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}T${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`;
  const list = data.products.filter((product) => product.title.toLowerCase().includes(q.toLowerCase())).slice(0, 40);
  useTitle('Flash sale');
  return (
    <Guard>
      <section className="dz-panel">
        <h2>Flash sale</h2>
        <p>Admin sets when the sale ends and which products are included. Sellers can only mark a product for the current window.</p>
        <p>{data.products.filter((product) => product.flash).length} products are in this sale.</p>
        <div className="dz-form-grid">
          <label className="dz-field">Ends
            <input type="datetime-local" defaultValue={local} onBlur={(event) => setFlashEnds(event.target.value)} />
          </label>
          <label className="dz-field">Find a product
            <input value={q} onChange={(event) => setQ(event.target.value)} />
          </label>
        </div>
      </section>
      <ul className="dz-desk-list">
        {list.map((product) => (
          <li key={product.id}>
            <span>{product.title}</span>
            <button type="button" className="dz-btn ghost" onClick={() => setFlash(product.id, !product.flash)}>{product.flash ? 'Remove from sale' : 'Add to sale'}</button>
          </li>
        ))}
      </ul>
    </Guard>
  );
}

export function AdminTickets() {
  const data = useDaraz();
  useTitle('Tickets');
  return (
    <Guard>
      <h2>Help tickets</h2>
      {data.tickets.map((ticket) => (
        <article key={ticket.id} className="dz-desk-card">
          <header className="dz-desk-meta">
            <strong>{ticket.topic}</strong>
            <span>{ticket.name}</span>
            <span>{ticket.status}</span>
          </header>
          <p>{ticket.message}</p>
          <button type="button" className="dz-btn ghost" onClick={() => setTicketStatus(ticket.id, ticket.status === 'open' ? 'closed' : 'open')}>
            {ticket.status === 'open' ? 'Close' : 'Reopen'}
          </button>
        </article>
      ))}
      {data.tickets.length === 0 && <p className="dz-desk-empty">No tickets.</p>}
    </Guard>
  );
}

