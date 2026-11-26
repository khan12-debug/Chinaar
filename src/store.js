import { useSyncExternalStore } from 'react';
import { createSeed } from './catalog';

const KEY = 'fayz-ui-v3';

function endOfDay() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function persistable(state) {
  const { toasts, ...rest } = state;
  return rest;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 4 && Array.isArray(parsed.products) && parsed.products.length >= 200) {
        if (!parsed.flashEnds || parsed.flashEnds < Date.now()) parsed.flashEnds = endOfDay();
        if (!Array.isArray(parsed.referrals)) parsed.referrals = [];
        return { ...parsed, toasts: [] };
      }
    }
  } catch {
    /* fresh seed */
  }
  const fresh = createSeed();
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return { ...fresh, toasts: [] };
}

let state = load();
const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

function write(next) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(persistable(next)));
  emit();
}

function patch(recipe) {
  write(recipe(state));
}

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDaraz() {
  return useSyncExternalStore(subscribe, getState, getState);
}

export function money(n) {
  const v = Math.max(0, Math.round(Number(n) || 0));
  return `Rs. ${v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function percentOff(price, was) {
  if (!was || was <= price) return 0;
  return Math.round((1 - price / was) * 100);
}

export function formatWhen(ts) {
  return new Date(ts).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function eta(days = 4) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function uid(prefix) {
  return `${prefix}${Math.random().toString(36).slice(2, 7)}${Date.now().toString(36).slice(-3)}`;
}

function toast(message, tone = 'ok') {
  const id = uid('t');
  patch((s) => ({ ...s, toasts: [...(s.toasts || []), { id, message, tone }] }));
  window.setTimeout(() => {
    patch((s) => ({ ...s, toasts: (s.toasts || []).filter((item) => item.id !== id) }));
  }, 2600);
}

export function dismissToast(id) {
  patch((s) => ({ ...s, toasts: (s.toasts || []).filter((item) => item.id !== id) }));
}

export function currentUser(s = state) {
  if (!s.sessionUserId) return null;
  return s.users.find((user) => user.id === s.sessionUserId) || null;
}

export function cartOwner(s = state) {
  return s.sessionUserId || s.guestId;
}

export function sellerById(s, id) {
  return s.sellers.find((seller) => seller.id === id) || null;
}

export function isLive(s, product) {
  if (!product || product.status !== 'active') return false;
  const seller = sellerById(s, product.sellerId);
  return !!seller && seller.status === 'active';
}

export function defaultSelection(product) {
  const selection = {};
  (product.optionGroups || []).forEach((group) => {
    selection[group.name] = group.values[0]?.label || '';
  });
  return selection;
}

export function selectionDelta(product, selection) {
  let delta = 0;
  (product.optionGroups || []).forEach((group) => {
    const label = selection?.[group.name];
    const value = group.values.find((item) => item.label === label);
    if (value?.delta) delta += value.delta;
  });
  return delta;
}

export function unitPrice(product, selection) {
  return product.price + selectionDelta(product, selection);
}

export function selectionLabel(selection) {
  return Object.values(selection || {}).filter(Boolean).join(' / ');
}

export function cartLines(s = state) {
  return s.carts[cartOwner(s)] || [];
}

export function cartCount(s = state) {
  return cartLines(s).reduce((sum, line) => sum + line.qty, 0);
}

export function visibleProducts(s = state) {
  return s.products.filter((product) => isLive(s, product));
}

export function findProduct(s, id) {
  return s.products.find((product) => product.id === id) || null;
}

function notify(notifications, userId, text, href) {
  if (!userId) return notifications;
  const list = notifications[userId] || [];
  return {
    ...notifications,
    [userId]: [{ id: uid('n'), text, href, read: false, createdAt: Date.now() }, ...list].slice(0, 40),
  };
}

export function setLang(lang) {
  patch((s) => ({ ...s, lang }));
}

export function setShipCity(shipCity) {
  patch((s) => ({ ...s, shipCity }));
  toast(`Delivery city set to ${shipCity}`);
}

export function rememberSearch(q) {
  const query = q.trim();
  if (!query) return;
  patch((s) => ({
    ...s,
    recentSearches: [query, ...s.recentSearches.filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, 8),
  }));
}

export function login(email, password) {
  const user = state.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    toast('Email or password does not match', 'err');
    return null;
  }
  if (user.banned) {
    toast('This account is closed', 'err');
    return null;
  }
  patch((s) => {
    const guest = s.carts[s.guestId] || [];
    const merged = (s.carts[user.id] || []).map((line) => ({ ...line }));
    guest.forEach((line) => {
      const hit = merged.find((item) => item.productId === line.productId && item.variantLabel === line.variantLabel);
      if (hit) hit.qty += line.qty;
      else merged.push({ ...line });
    });
    const guestWish = s.wishlists[s.guestId] || [];
    const myWish = new Set([...(s.wishlists[user.id] || []), ...guestWish]);
    return {
      ...s,
      sessionUserId: user.id,
      carts: { ...s.carts, [user.id]: merged, [s.guestId]: [] },
      wishlists: { ...s.wishlists, [user.id]: [...myWish], [s.guestId]: [] },
    };
  });
  toast(`Welcome back, ${user.name.split(' ')[0]}`);
  return user;
}

export function logout() {
  patch((s) => ({ ...s, sessionUserId: null, buyNow: null }));
}

export function canRefer(user) {
  return Boolean(user && (user.role === 'admin' || user.role === 'seller' || user.sellerId));
}

export function referralLists(data, userId) {
  const rows = (data.referrals || []).filter((row) => row.referrerId === userId && row.status === 'sent');
  return rows.sort((left, right) => (right.createdAt || 0) - (left.createdAt || 0));
}

export function referralInvite({ from = '', store = '', city = '' } = {}) {
  const who = from.trim() || (store.trim() ? 'A Chinar seller' : 'Chinar');
  const place = store.trim()
    ? `${who} at ${store.trim()}${city.trim() ? ` in ${city.trim()}` : ''}`
    : who;
  return `${place} invited you to create an account and shop from stores across Pakistan. Pay by cash on delivery, JazzCash, EasyPaisa, or card.`;
}

export function referralLink(user, sellers = state.sellers) {
  const seller = user?.sellerId ? (sellers || []).find((item) => item.id === user.sellerId) : null;
  const q = new URLSearchParams();
  const from = (seller?.owner || user?.name || '').trim().slice(0, 80);
  if (from) q.set('from', from);
  if (seller?.name) q.set('store', seller.name.trim().slice(0, 80));
  if (seller?.city) q.set('city', seller.city.trim().slice(0, 40));
  const query = q.toString();
  return `${window.location.origin}/signup${query ? `?${query}` : ''}`;
}

export function referralShareText(user, sellers = state.sellers) {
  const seller = user?.sellerId ? (sellers || []).find((item) => item.id === user.sellerId) : null;
  const message = referralInvite({
    from: seller?.owner || user?.name || '',
    store: seller?.name || '',
    city: seller?.city || '',
  });
  return `You are invited to Chinar.\n\n${message}\n\n${referralLink(user, sellers)}`;
}

export function shareReferral() {
  const user = currentUser();
  if (!canRefer(user)) {
    toast('Only a seller or admin can refer a friend', 'err');
    return null;
  }
  const sent = {
    id: uid('ref'),
    referrerId: user.id,
    status: 'sent',
    createdAt: Date.now(),
  };
  patch((s) => ({
    ...s,
    referrals: [...(s.referrals || []), sent],
  }));
  const link = referralShareText(user);
  const copied = () => toast('Invitation copied');
  const fallback = () => {
    const input = document.createElement('textarea');
    input.value = link;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    if (ok) copied();
    else toast('Invitation copied');
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(link).then(copied).catch(fallback);
  } else {
    fallback();
  }
  return link;
}

export function signup({ name, email, password, phone, address }) {
  if (!name.trim() || !email.trim() || password.length < 6 || !phone.trim() || !address?.line?.trim() || !address?.area?.trim()) {
    toast('Name, email, phone, address and a password of 6 characters are required', 'err');
    return null;
  }
  if (state.users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
    toast('That email is already registered', 'err');
    return null;
  }
  const user = {
    id: uid('u'),
    name: name.trim(),
    email: email.trim(),
    password,
    phone: phone.trim(),
    role: 'buyer',
    banned: false,
  };
  const saved = {
    id: uid('addr'),
    name: name.trim(),
    phone: phone.trim(),
    city: address.city || 'Karachi',
    area: address.area.trim(),
    line: address.line.trim(),
    label: 'Home',
    isDefault: true,
  };
  patch((s) => ({
    ...s,
    users: [...s.users, user],
    addresses: { ...s.addresses, [user.id]: [saved] },
    sessionUserId: user.id,
  }));
  toast('Account created');
  return user;
}

export function updateProfile({ name, phone, password }) {
  const user = currentUser();
  if (!user) return;
  patch((s) => ({
    ...s,
    users: s.users.map((item) =>
      item.id === user.id
        ? { ...item, name: name.trim() || item.name, phone: phone.trim(), password: password || item.password }
        : item,
    ),
  }));
  toast('Profile saved');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function updateCredentials({ email, currentPassword, newPassword } = {}) {
  const user = currentUser();
  if (!user) {
    toast('Log in before changing your email or password', 'err');
    return false;
  }
  if (typeof currentPassword !== 'string' || user.password !== currentPassword) {
    toast('Current password is wrong. Nothing was changed.', 'err');
    return false;
  }
  const nextEmail = typeof email === 'string' ? email.trim() : '';
  const nextPassword = typeof newPassword === 'string' ? newPassword : '';
  const changingEmail = nextEmail.length > 0;
  const changingPassword = nextPassword.length > 0;
  if (!changingEmail && !changingPassword) {
    toast('Enter a new email or a new password.', 'err');
    return false;
  }
  if (changingEmail && !EMAIL_RE.test(nextEmail)) {
    toast('Enter a valid email address.', 'err');
    return false;
  }
  if (changingEmail && state.users.some((item) => item.id !== user.id && item.email.toLowerCase() === nextEmail.toLowerCase())) {
    toast('That email is already used by another account. Nothing was changed.', 'err');
    return false;
  }
  if (changingPassword && nextPassword.length < 6) {
    toast('New password must be at least 6 characters.', 'err');
    return false;
  }
  patch((s) => ({
    ...s,
    sessionUserId: s.sessionUserId,
    users: s.users.map((item) => {
      if (item.id !== user.id) return item;
      return {
        ...item,
        email: changingEmail ? nextEmail : item.email,
        password: changingPassword ? nextPassword : item.password,
      };
    }),
  }));
  if (changingEmail && changingPassword) toast('Email and password updated. Use them the next time you log in.');
  else if (changingEmail) toast('Email updated. Use the new email the next time you log in.');
  else toast('Password updated. Use it the next time you log in.');
  return true;
}

function clampQty(product, qty) {
  return Math.max(1, Math.min(product.stock || 1, qty));
}

export function addToCart(productId, selection, qty = 1) {
  const product = findProduct(state, productId);
  if (!product || !isLive(state, product)) {
    toast('This product is not available', 'err');
    return;
  }
  const variantLabel = selectionLabel(selection);
  const variantDelta = selectionDelta(product, selection);
  const owner = cartOwner();
  let added = false;
  patch((s) => {
    const lines = (s.carts[owner] || []).map((line) => ({ ...line }));
    const hit = lines.find((line) => line.productId === productId && line.variantLabel === variantLabel);
    const nextQty = (hit?.qty || 0) + qty;
    if (nextQty > product.stock) return s;
    added = true;
    if (hit) hit.qty = nextQty;
    else lines.push({ productId, qty, variantLabel, variantDelta, selected: true });
    return { ...s, carts: { ...s.carts, [owner]: lines } };
  });
  toast(added ? 'Added to cart' : `Only ${product.stock} in stock`, added ? 'ok' : 'err');
}

export function setBuyNow(productId, selection, qty) {
  const product = findProduct(state, productId);
  if (!product) return;
  const safeQty = clampQty(product, qty);
  patch((s) => ({
    ...s,
    buyNow: {
      productId,
      qty: safeQty,
      variantLabel: selectionLabel(selection),
      variantDelta: selectionDelta(product, selection),
      selected: true,
    },
  }));
}

export function updateCartQty(productId, variantLabel, qty) {
  const product = findProduct(state, productId);
  const owner = cartOwner();
  patch((s) => ({
    ...s,
    carts: {
      ...s.carts,
      [owner]: (s.carts[owner] || []).map((line) =>
        line.productId === productId && line.variantLabel === variantLabel
          ? { ...line, qty: Math.max(1, Math.min(product?.stock || qty, qty)) }
          : line,
      ),
    },
  }));
}

export function toggleCartSelected(productId, variantLabel, selected) {
  const owner = cartOwner();
  patch((s) => ({
    ...s,
    carts: {
      ...s.carts,
      [owner]: (s.carts[owner] || []).map((line) =>
        line.productId === productId && line.variantLabel === variantLabel ? { ...line, selected } : line,
      ),
    },
  }));
}

export function toggleAllCart(selected) {
  const owner = cartOwner();
  patch((s) => ({
    ...s,
    carts: {
      ...s.carts,
      [owner]: (s.carts[owner] || []).map((line) => ({ ...line, selected })),
    },
  }));
}

export function removeCartLine(productId, variantLabel) {
  const owner = cartOwner();
  patch((s) => ({
    ...s,
    carts: {
      ...s.carts,
      [owner]: (s.carts[owner] || []).filter((line) => !(line.productId === productId && line.variantLabel === variantLabel)),
    },
  }));
}

export function toggleWish(productId) {
  const owner = cartOwner();
  patch((s) => {
    const list = s.wishlists[owner] || [];
    const has = list.includes(productId);
    return {
      ...s,
      wishlists: {
        ...s.wishlists,
        [owner]: has ? list.filter((id) => id !== productId) : [productId, ...list],
      },
    };
  });
}

export function wished(s, productId) {
  const list = s.wishlists[cartOwner(s)] || [];
  return list.includes(productId);
}

export function saveAddress(address) {
  const user = currentUser();
  if (!user) {
    toast('Log in to save an address', 'err');
    return null;
  }
  let id = address.id;
  patch((s) => {
    let list = (s.addresses[user.id] || []).map((item) => ({ ...item }));
    if (address.isDefault) list = list.map((item) => ({ ...item, isDefault: false }));
    if (!id) {
      id = uid('addr');
      list.push({ ...address, id });
    } else {
      list = list.map((item) => (item.id === id ? { ...item, ...address, id } : item));
    }
    return { ...s, addresses: { ...s.addresses, [user.id]: list } };
  });
  toast('Address saved');
  return id;
}

export function deleteAddress(id) {
  const user = currentUser();
  if (!user) return;
  patch((s) => ({
    ...s,
    addresses: { ...s.addresses, [user.id]: (s.addresses[user.id] || []).filter((item) => item.id !== id) },
  }));
}

export function quoteVoucher(code, items) {
  const user = currentUser();
  const voucher = state.vouchers.find((item) => item.active && item.code.toLowerCase() === code.trim().toLowerCase());
  if (!voucher) return { error: 'Voucher not found' };
  if (voucher.expires < Date.now()) return { error: 'This voucher has expired' };
  if (user && (state.voucherUses[voucher.code] || []).includes(user.id)) return { error: 'You already used this voucher' };
  const applicable = voucher.sellerId ? items.filter((item) => item.sellerId === voucher.sellerId) : items;
  const base = applicable.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (!applicable.length) return { error: 'This voucher does not cover these stores' };
  if (base < voucher.min) return { error: `Spend ${money(voucher.min)} on eligible items` };
  let discount = 0;
  let shipOff = 0;
  if (voucher.type === 'percent') discount = Math.min(voucher.cap || base, Math.round((base * voucher.amount) / 100));
  if (voucher.type === 'flat') discount = Math.min(voucher.amount, base);
  if (voucher.type === 'ship') shipOff = voucher.amount;
  return { discount, shipOff, code: voucher.code, sellerId: voucher.sellerId };
}

export function shippingFee(items, subtotal, discount, method, shipOff = 0) {
  const base = method === 'express' ? 290 : 150;
  const free = items.every((item) => item.freeShipping) || subtotal - discount >= 2500;
  return Math.max(0, (free ? 0 : base) - (free ? 0 : shipOff));
}

function materialize(lines) {
  const items = [];
  for (const line of lines) {
    const product = findProduct(state, line.productId);
    if (!product || !isLive(state, product)) return { error: 'An item is no longer for sale' };
    if (product.stock < line.qty) return { error: `Only ${product.stock} left of ${product.title}` };
    items.push({
      id: uid('li'),
      productId: product.id,
      sellerId: product.sellerId,
      title: product.title,
      image: product.images[0],
      qty: line.qty,
      price: product.price + (line.variantDelta || 0),
      variant: line.variantLabel || '',
      freeShipping: product.freeShipping,
      status: 'pending',
      returnReason: '',
    });
  }
  return { items };
}

export function placeOrder({ addressId, payment, voucherCode, note, mode, method }) {
  const user = currentUser();
  if (!user) {
    toast('Log in to place the order', 'err');
    return null;
  }
  const address = (state.addresses[user.id] || []).find((item) => item.id === addressId);
  if (!address) {
    toast('Choose a delivery address', 'err');
    return null;
  }
  const source = mode === 'buy' ? (state.buyNow ? [state.buyNow] : []) : cartLines().filter((line) => line.selected !== false);
  if (!source.length) {
    toast('Nothing selected to check out', 'err');
    return null;
  }
  const built = materialize(source);
  if (built.error) {
    toast(built.error, 'err');
    return null;
  }
  const subtotal = built.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  let discount = 0;
  let shipOff = 0;
  let applied = '';
  if (voucherCode?.trim()) {
    const quote = quoteVoucher(voucherCode, built.items);
    if (quote.error) {
      toast(quote.error, 'err');
      return null;
    }
    discount = quote.discount;
    shipOff = quote.shipOff;
    applied = quote.code;
  }
  const shipping = shippingFee(built.items, subtotal, discount, method, shipOff);
  const order = {
    id: `DZ${Date.now().toString().slice(-8)}`,
    userId: user.id,
    createdAt: Date.now(),
    address,
    payment,
    note: note || '',
    items: built.items,
    subtotal,
    discount,
    shipping,
    total: Math.max(0, subtotal - discount + shipping),
    voucherCode: applied,
  };
  patch((s) => {
    let productsNext = s.products.map((product) => {
      const taken = built.items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.qty, 0);
      if (!taken) return product;
      return { ...product, stock: product.stock - taken, sold: product.sold + taken };
    });
    const owner = user.id;
    const carts = { ...s.carts };
    if (mode === 'buy') {
      /* buy now does not clear the cart */
    } else {
      carts[owner] = (carts[owner] || []).filter((line) => line.selected === false);
    }
    let notifications = s.notifications;
    notifications = notify(notifications, user.id, `Order ${order.id} is placed.`, `/account/orders/${order.id}`);
    const sellerIds = [...new Set(built.items.map((item) => item.sellerId))];
    sellerIds.forEach((sellerId) => {
      const seller = s.sellers.find((item) => item.id === sellerId);
      if (seller) {
        notifications = notify(notifications, seller.userId, `New order ${order.id}.`, '/seller/orders');
      }
    });
    const voucherUses = { ...s.voucherUses };
    if (applied) voucherUses[applied] = [...(voucherUses[applied] || []), user.id];
    return {
      ...s,
      products: productsNext,
      orders: [order, ...s.orders],
      carts,
      buyNow: mode === 'buy' ? null : s.buyNow,
      notifications,
      voucherUses,
    };
  });
  toast('Order placed');
  return order.id;
}

export function cancelItem(orderId, itemId) {
  const user = currentUser();
  let done = false;
  patch((s) => {
    const before = s.orders.find((order) => order.id === orderId && order.userId === user?.id)?.items.find((item) => item.id === itemId);
    if (!before || (before.status !== 'pending' && before.status !== 'to_ship')) return s;
    done = true;
    const orders = s.orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        items: order.items.map((item) => (item.id === itemId ? { ...item, status: 'cancelled' } : item)),
      };
    });
    const products = s.products.map((product) =>
      product.id === before.productId
        ? { ...product, stock: product.stock + before.qty, sold: Math.max(0, product.sold - before.qty) }
        : product,
    );
    const seller = s.sellers.find((item) => item.id === before.sellerId);
    const notifications = notify(s.notifications, seller?.userId, `A buyer cancelled an item on ${orderId}.`, '/seller/orders');
    return { ...s, orders, products, notifications };
  });
  toast(done ? 'Item cancelled' : 'This item can no longer be cancelled', done ? 'ok' : 'err');
}

export function requestReturn(orderId, itemId, reason) {
  const user = currentUser();
  if (!reason?.trim()) {
    toast('Add a reason for the return', 'err');
    return;
  }
  let ok = false;
  patch((s) => ({
    ...s,
    orders: s.orders.map((order) => {
      if (order.id !== orderId || order.userId !== user?.id) return order;
      return {
        ...order,
        items: order.items.map((item) => {
          if (item.id !== itemId || item.status !== 'delivered') return item;
          ok = true;
          return { ...item, status: 'return_requested', returnReason: reason.trim() };
        }),
      };
    }),
  }));
  toast(ok ? 'Return requested' : 'Only delivered items can be returned', ok ? 'ok' : 'err');
}

export function setItemStatus(orderId, itemId, status) {
  const user = currentUser();
  const seller = state.sellers.find((item) => item.id === user?.sellerId);
  const isAdmin = user?.role === 'admin';
  if (!seller && !isAdmin) return;
  patch((s) => {
    let notifications = s.notifications;
    let products = s.products;
    const orders = s.orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        items: order.items.map((item) => {
          if (item.id !== itemId) return item;
          if (!isAdmin && item.sellerId !== seller.id) return item;
          const allowed = {
            pending: ['to_ship', 'cancelled'],
            to_ship: ['shipped', 'cancelled'],
            shipped: ['delivered'],
            return_requested: ['returned', 'delivered'],
          };
          if (!(allowed[item.status] || []).includes(status)) return item;
          if (status === 'cancelled' && item.status !== 'cancelled') {
            products = products.map((product) =>
              product.id === item.productId
                ? { ...product, stock: product.stock + item.qty, sold: Math.max(0, product.sold - item.qty) }
                : product,
            );
          }
          notifications = notify(
            notifications,
            order.userId,
            `${item.title} is now ${status.replaceAll('_', ' ')}.`,
            `/account/orders/${order.id}`,
          );
          return { ...item, status };
        }),
      };
    });
    return { ...s, orders, notifications, products };
  });
  toast('Order updated');
}

export function addReview({ productId, rating, text }) {
  const user = currentUser();
  if (!user) {
    toast('Log in to review', 'err');
    return;
  }
  const bought = state.orders.some(
    (order) => order.userId === user.id && order.items.some((item) => item.productId === productId && item.status === 'delivered'),
  );
  if (!bought) {
    toast('You can review this after it is delivered', 'err');
    return;
  }
  if (state.reviews.some((review) => review.userId === user.id && review.productId === productId)) {
    toast('You already reviewed this product', 'err');
    return;
  }
  const review = {
    id: uid('r'),
    productId,
    userId: user.id,
    userName: user.name,
    rating,
    text: text.trim(),
    createdAt: Date.now(),
    reply: '',
  };
  patch((s) => {
    const reviews = [review, ...s.reviews];
    const products = s.products.map((product) => {
      if (product.id !== productId) return product;
      const mine = reviews.filter((item) => item.productId === productId);
      const avg = mine.reduce((sum, item) => sum + item.rating, 0) / mine.length;
      return { ...product, rating: Math.round(avg * 10) / 10, reviewCount: mine.length };
    });
    return { ...s, reviews, products };
  });
  toast('Review published');
}

export function replyReview(reviewId, reply) {
  const user = currentUser();
  const sellerId = user?.sellerId;
  patch((s) => ({
    ...s,
    reviews: s.reviews.map((review) => {
      if (review.id !== reviewId) return review;
      const product = s.products.find((item) => item.id === review.productId);
      if (!product || (product.sellerId !== sellerId && user.role !== 'admin')) return review;
      return { ...review, reply: reply.trim() };
    }),
  }));
  toast('Reply saved');
}

export function askQuestion(productId, text) {
  const user = currentUser();
  if (!user) {
    toast('Log in to ask a question', 'err');
    return;
  }
  if (!text.trim()) return;
  patch((s) => ({
    ...s,
    questions: [
      { id: uid('q'), productId, userId: user.id, userName: user.name, text: text.trim(), answer: '', createdAt: Date.now() },
      ...s.questions,
    ],
  }));
  toast('Question sent to the seller');
}

export function answerQuestion(id, answer) {
  const user = currentUser();
  patch((s) => ({
    ...s,
    questions: s.questions.map((question) => {
      if (question.id !== id) return question;
      const product = s.products.find((item) => item.id === question.productId);
      if (!product || (product.sellerId !== user?.sellerId && user?.role !== 'admin')) return question;
      return { ...question, answer: answer.trim() };
    }),
  }));
  toast('Answer saved');
}

export function toggleFollow(sellerId) {
  const user = currentUser();
  if (!user) {
    toast('Log in to follow a store', 'err');
    return;
  }
  patch((s) => {
    const list = s.follows[user.id] || [];
    const has = list.includes(sellerId);
    return {
      ...s,
      follows: { ...s.follows, [user.id]: has ? list.filter((id) => id !== sellerId) : [...list, sellerId] },
      sellers: s.sellers.map((seller) =>
        seller.id === sellerId ? { ...seller, followers: Math.max(0, seller.followers + (has ? -1 : 1)) } : seller,
      ),
    };
  });
}

export function sendMessage({ sellerId, text, productId }) {
  const user = currentUser();
  if (!user) {
    toast('Log in to message the store', 'err');
    return;
  }
  if (!text.trim()) return;
  const seller = sellerById(state, sellerId);
  patch((s) => ({
    ...s,
    messages: [
      ...s.messages,
      {
        id: uid('m'),
        sellerId,
        userId: user.id,
        userName: user.name,
        productId: productId || '',
        from: 'buyer',
        text: text.trim(),
        createdAt: Date.now(),
        read: false,
      },
    ],
    notifications: notify(s.notifications, seller?.userId, `${user.name} sent a message.`, '/seller/inbox'),
  }));
  toast('Message sent');
}

export function sendSellerReply(buyerId, text, productId) {
  const user = currentUser();
  if (!user?.sellerId || !text.trim()) return;
  patch((s) => ({
    ...s,
    messages: [
      ...s.messages,
      {
        id: uid('m'),
        sellerId: user.sellerId,
        userId: buyerId,
        userName: s.users.find((item) => item.id === buyerId)?.name || 'Buyer',
        productId: productId || '',
        from: 'seller',
        text: text.trim(),
        createdAt: Date.now(),
        read: false,
      },
    ],
    notifications: notify(s.notifications, buyerId, `${sellerById(s, user.sellerId)?.name || 'Store'} replied.`, '/account'),
  }));
}

export function markThreadRead(sellerId, userId) {
  patch((s) => ({
    ...s,
    messages: s.messages.map((message) =>
      message.sellerId === sellerId && message.userId === userId ? { ...message, read: true } : message,
    ),
  }));
}

export function setFlash(id, flash) {
  patch((s) => ({
    ...s,
    products: s.products.map((product) => (product.id === id ? { ...product, flash } : product)),
  }));
}

export function setFlashEnds(value) {
  const time = new Date(value).getTime();
  if (!time) return;
  patch((s) => ({ ...s, flashEnds: time }));
}

export const payoutMethods = ['Bank transfer', 'JazzCash', 'EasyPaisa'];

export function sellerPayouts(seller) {
  if (Array.isArray(seller?.payouts) && seller.payouts.length) {
    return seller.payouts.map((item) => ({
      method: item.method || payoutMethods[0],
      account: item.account || '',
    }));
  }
  if (seller?.payout || seller?.payoutAccount) {
    return [{ method: seller.payout || payoutMethods[0], account: seller.payoutAccount || '' }];
  }
  return [{ method: payoutMethods[0], account: '' }];
}

export function normalizePayouts(list) {
  const rows = (list || []).map((item) => ({
    method: String(item?.method || '').trim(),
    account: String(item?.account || '').trim(),
  }));
  if (!rows.length || rows.some((item) => !item.method || !item.account)) {
    toast('Each payout needs a method and an account', 'err');
    return null;
  }
  const seen = new Set();
  for (const item of rows) {
    const key = `${item.method}|${item.account.toLowerCase()}`;
    if (seen.has(key)) {
      toast('That payout is already on the list', 'err');
      return null;
    }
    seen.add(key);
  }
  return rows;
}

export function openStore({ name, description, city, owner, phone, area, address, payout, payoutAccount, payouts, email, password }) {
  const methods = normalizePayouts(payouts || (payout || payoutAccount ? [{ method: payout, account: payoutAccount }] : []));
  if (!methods) return null;
  if (!String(name || '').trim() || !String(owner || '').trim() || !String(phone || '').trim() || !String(city || '').trim() || !String(area || '').trim() || !String(address || '').trim() || !String(description || '').trim()) {
    toast('Store name, owner, phone, city, area, pickup address and description are required', 'err');
    return null;
  }
  let user = currentUser();
  if (!user && !String(email || '').trim()) {
    toast('Enter an email and password. Those become your seller login.', 'err');
    return null;
  }
  if (!user && email && password) {
    if (password.length < 6) {
      toast('Use a password of at least 6 characters', 'err');
      return null;
    }
    if (state.users.some((item) => item.email.toLowerCase() === email.trim().toLowerCase())) {
      toast('That email already has an account. Log in, then open a store.', 'err');
      return null;
    }
    user = {
      id: uid('u'),
      name: (owner || name).trim(),
      email: email.trim(),
      password,
      phone: (phone || '').trim(),
      role: 'buyer',
      banned: false,
    };
    patch((s) => ({ ...s, users: [...s.users, user], sessionUserId: user.id }));
    user = currentUser();
  }
  if (!user) {
    toast('Enter the store login details, or log in first', 'err');
    return null;
  }
  if (user.role === 'admin') {
    toast('The admin account shops and moderates. Use a seller login to open a store.', 'err');
    return null;
  }
  if (user.sellerId) return user.sellerId;
  const seller = {
    id: uid('s'),
    userId: user.id,
    slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || uid('store'),
    name: name.trim(),
    owner: (owner || user.name).trim(),
    city: city || 'Karachi',
    phone: (phone || user.phone || '').trim(),
    area: (area || '').trim(),
    address: (address || '').trim(),
    payouts: methods,
    payout: methods[0].method,
    payoutAccount: methods[0].account,
    mall: false,
    positive: 100,
    shipOnTime: 100,
    followers: 0,
    joined: new Date().toISOString().slice(0, 10),
    responseRate: 100,
    banner: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1400&q=70',
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=70',
    description: description.trim() || 'New store on Chinar.',
    status: 'active',
  };
  patch((s) => ({
    ...s,
    sellers: [...s.sellers, seller],
    users: s.users.map((item) => (item.id === user.id ? { ...item, role: 'seller', sellerId: seller.id } : item)),
  }));
  toast('Store is live');
  return seller.id;
}

export function saveStore(partial) {
  const user = currentUser();
  if (!user?.sellerId) return;
  patch((s) => ({
    ...s,
    sellers: s.sellers.map((seller) => (seller.id === user.sellerId ? { ...seller, ...partial, id: seller.id, userId: seller.userId } : seller)),
  }));
  toast('Store saved');
}

export function saveProduct(input) {
  const user = currentUser();
  const seller = state.sellers.find((item) => item.id === user?.sellerId);
  if (!seller) {
    toast('Open a store first', 'err');
    return null;
  }
  if (seller.status !== 'active') {
    toast('This store is suspended', 'err');
    return null;
  }
  if (!input.title?.trim() || !(Number(input.price) > 0)) {
    toast('Title and price are required', 'err');
    return null;
  }
  const images = (input.images || []).map((item) => item.trim()).filter(Boolean);
  if (!images.length) {
    toast('Add at least one photo', 'err');
    return null;
  }
  const product = {
    id: input.id || uid('p'),
    sellerId: seller.id,
    category: input.category,
    sub: input.sub || '',
    title: input.title.trim(),
    brand: input.brand?.trim() || seller.name,
    price: Math.round(Number(input.price)),
    was: Math.round(Number(input.was) || 0) || Math.round(Number(input.price)),
    images,
    optionGroups: input.optionGroups || [],
    stock: Math.max(0, Number(input.stock) || 0),
    sold: input.sold || 0,
    freeShipping: !!input.freeShipping,
    cod: input.cod !== false,
    mall: !!seller.mall && !!input.mall,
    flash: !!input.flash,
    status: 'active',
    featured: !!input.featured,
    createdAt: input.createdAt || Date.now(),
    highlights: input.highlights?.length ? input.highlights : ['Packed by the seller', 'Cash on delivery where the box says so'],
    specs: input.specs?.length ? input.specs : [['Brand', input.brand || seller.name]],
    description: input.description?.trim() || input.title.trim(),
    warranty: input.warranty || '14-day return on unused items.',
    rating: input.rating || 0,
    reviewCount: input.reviewCount || 0,
  };
  patch((s) => {
    const exists = s.products.some((item) => item.id === product.id);
    return {
      ...s,
      products: exists ? s.products.map((item) => (item.id === product.id ? { ...item, ...product, sold: item.sold, rating: item.rating, reviewCount: item.reviewCount } : item)) : [product, ...s.products],
    };
  });
  toast(input.id ? 'Product updated' : 'Product published');
  return product.id;
}

export function setProductStatus(id, status) {
  patch((s) => ({
    ...s,
    products: s.products.map((product) => (product.id === id ? { ...product, status } : product)),
  }));
}

export function setFeatured(id, featured) {
  patch((s) => ({
    ...s,
    products: s.products.map((product) => (product.id === id ? { ...product, featured } : product)),
  }));
  toast(featured ? 'Featured on the shop' : 'Removed from featured');
}

export function saveVoucher(voucher) {
  const user = currentUser();
  const code = voucher.code.trim().toUpperCase();
  if (!code) {
    toast('Add a voucher code', 'err');
    return;
  }
  const sellerId = user?.role === 'admin' ? voucher.sellerId || null : user?.sellerId || null;
  const next = {
    code,
    type: voucher.type,
    amount: Number(voucher.amount) || 0,
    min: Number(voucher.min) || 0,
    cap: Number(voucher.cap) || 0,
    sellerId,
    expires: Number(voucher.expires) || Date.now() + 86400000 * 30,
    active: voucher.active !== false,
  };
  patch((s) => {
    const exists = s.vouchers.some((item) => item.code === code);
    return { ...s, vouchers: exists ? s.vouchers.map((item) => (item.code === code ? next : item)) : [...s.vouchers, next] };
  });
  toast('Voucher saved');
}

export function setVoucherActive(code, active) {
  patch((s) => ({
    ...s,
    vouchers: s.vouchers.map((item) => (item.code === code ? { ...item, active } : item)),
  }));
}

export function setSellerStatus(id, status) {
  patch((s) => ({
    ...s,
    sellers: s.sellers.map((seller) => (seller.id === id ? { ...seller, status } : seller)),
  }));
  toast(status === 'active' ? 'Seller restored' : 'Seller suspended');
}

export function setUserBanned(id, banned) {
  if (id === state.sessionUserId) {
    toast('You cannot close the account you are using', 'err');
    return;
  }
  patch((s) => ({
    ...s,
    users: s.users.map((user) => (user.id === id ? { ...user, banned } : user)),
  }));
}

export function saveBanner(banner) {
  patch((s) => {
    if (!banner.id) {
      return { ...s, banners: [...s.banners, { ...banner, id: uid('b') }] };
    }
    return { ...s, banners: s.banners.map((item) => (item.id === banner.id ? { ...item, ...banner } : item)) };
  });
  toast('Campaign saved');
}

export function deleteBanner(id) {
  patch((s) => ({ ...s, banners: s.banners.filter((item) => item.id !== id) }));
}

export function saveCategory(cat) {
  patch((s) => {
    const exists = s.categories.some((item) => item.slug === cat.slug);
    const next = {
      slug: cat.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: cat.name.trim(),
      subs: cat.subs,
    };
    if (!next.slug || !next.name) return s;
    return {
      ...s,
      categories: exists ? s.categories.map((item) => (item.slug === next.slug ? next : item)) : [...s.categories, next],
    };
  });
  toast('Category saved');
}

export function submitTicket({ topic, message }) {
  const user = currentUser();
  if (!message.trim()) return;
  patch((s) => ({
    ...s,
    tickets: [
      {
        id: uid('tk'),
        userId: user?.id || null,
        name: user?.name || 'Guest',
        email: user?.email || '',
        topic,
        message: message.trim(),
        status: 'open',
        createdAt: Date.now(),
      },
      ...s.tickets,
    ],
  }));
  toast('Message sent to support');
}

export function setTicketStatus(id, status) {
  patch((s) => ({
    ...s,
    tickets: s.tickets.map((ticket) => (ticket.id === id ? { ...ticket, status } : ticket)),
  }));
}

export function markNotificationsRead() {
  const user = currentUser();
  if (!user) return;
  patch((s) => ({
    ...s,
    notifications: {
      ...s.notifications,
      [user.id]: (s.notifications[user.id] || []).map((item) => ({ ...item, read: true })),
    },
  }));
}

export function resetDemo() {
  const fresh = createSeed();
  write({ ...fresh, toasts: [] });
  toast('Demo data restored');
}

export function fileToJpeg(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 900 / image.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    image.src = url;
  });
}
