import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { cities } from './catalog';
import {
  addReview,
  addToCart,
  askQuestion,
  cancelItem,
  cartLines,
  currentUser,
  defaultSelection,
  eta,
  findProduct,
  formatWhen,
  getState,
  isLive,
  login,
  markNotificationsRead,
  money,
  percentOff,
  placeOrder,
  quoteVoucher,
  referralInvite,
  saveAddress,
  deleteAddress,
  selectionDelta,
  sellerById,
  sendMessage,
  setBuyNow,
  setShipCity,
  shippingFee,
  signup,
  submitTicket,
  toggleAllCart,
  toggleCartSelected,
  toggleFollow,
  toggleWish,
  removeCartLine,
  updateCartQty,
  updateCredentials,
  updateProfile,
  useDaraz,
  visibleProducts,
  wished,
  openStore,
  unitPrice,
} from './store';
import { CategoryMenu, Countdown, Img, Modal, PayoutEditor, ProductCard, Qty, StarRating, Stars, lineView, payLabel, statusLabel, useT, useTitle } from './ui';

export function Home() {
  const data = useDaraz();
  const t = useT();
  useTitle('Online Shopping in Pakistan');
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(12);
  const banners = data.banners;
  const live = visibleProducts(data);
  const flash = live.filter((product) => product.flash);
  const picks = [...live].sort((a, b) => Number(b.featured) - Number(a.featured) || b.sold - a.sold);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((value) => (value + 1) % Math.max(banners.length, 1)), 5000);
    return () => window.clearInterval(id);
  }, [banners.length]);

  const slide = banners[index];
  const offers = (data.vouchers || []).filter((item) => item.active).slice(0, 5);
  const tiles = data.categories.flatMap((category) => {
    const sample = live.find((product) => product.category === category.slug);
    return [
      { key: category.slug, name: category.name, to: `/c/${category.slug}`, image: sample?.images[0] },
      ...category.subs.slice(0, 1).map((sub) => {
        const subSample = live.find((product) => product.category === category.slug && product.sub === sub.slug) || sample;
        return { key: `${category.slug}-${sub.slug}`, name: sub.name, to: `/c/${category.slug}?sub=${sub.slug}`, image: subSample?.images[0] };
      }),
    ];
  }).slice(0, 16);

  function offerText(item) {
    if (item.type === 'percent') return `${item.amount}% off over Rs. ${Number(item.min || 0).toLocaleString('en-PK')}`;
    if (item.type === 'flat') return `Rs. ${Number(item.amount).toLocaleString('en-PK')} off over Rs. ${Number(item.min || 0).toLocaleString('en-PK')}`;
    if (item.type === 'ship') return 'Drops the delivery fee';
    return 'Use at checkout';
  }

  return (
    <div className="dz-wrap dz-home">
      <section className="dz-hero">
        <div className="dz-slider">
          {slide && (
            <div className={`dz-slide ${slide.tone}`}>
              <div className="dz-slide-copy">
                <span className="dz-kicker">{slide.kicker}</span>
                <h2>{slide.title}</h2>
                <p>{slide.sub}</p>
                <Link className="dz-btn" to={slide.href}>{slide.cta}</Link>
              </div>
              {slide.image && <img className="dz-slide-photo" src={slide.image} alt="" />}
            </div>
          )}
          <button type="button" className="dz-arrow prev" aria-label="Previous banner" onClick={() => setIndex((value) => (value + banners.length - 1) % banners.length)}>‹</button>
          <button type="button" className="dz-arrow next" aria-label="Next banner" onClick={() => setIndex((value) => (value + 1) % banners.length)}>›</button>
          <div className="dz-dots">
            {banners.map((banner, dot) => (
              <button type="button" key={banner.id} className={dot === index ? 'on' : ''} aria-label={`Banner ${dot + 1}`} onClick={() => setIndex(dot)} />
            ))}
          </div>
        </div>
        <aside className="dz-vouchers">
          <strong>Vouchers</strong>
          {offers.map((item) => (
            <Link key={item.code} to={`/search?voucher=${encodeURIComponent(item.code)}`}>
              <b>{item.code}</b>
              <span>{offerText(item)}</span>
            </Link>
          ))}
        </aside>
      </section>

      <section className="dz-section dz-flash">
        <h2 className="dz-hometitle">{t('flash')}</h2>
        <div className="dz-flashbox">
          <div className="dz-flashbar">
            <span className="dz-sale-label">{t('onSale')}</span>
            <Countdown end={data.flashEnds} />
            <Link to="/flash">{t('shopAll')}</Link>
          </div>
          <div className="dz-row">
            {flash.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
      </section>

      <section className="dz-section">
        <h2 className="dz-hometitle">{t('categories')}</h2>
        <div className="dz-cats">
          {tiles.map((tile) => (
            <Link key={tile.key} to={tile.to} className="dz-cat">
              <Img src={tile.image} alt="" />
              {tile.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="dz-section">
        <h2 className="dz-hometitle">{t('just')}</h2>
        <div className="dz-grid">
          {picks.slice(0, shown).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {shown < picks.length && (
          <div className="dz-more">
            <button type="button" className="dz-btn line" onClick={() => setShown((value) => value + 12)}>Load more</button>
          </div>
        )}
      </section>
    </div>
  );
}

export function Listing() {
  const data = useDaraz();
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const flashOnly = location.pathname.endsWith('/flash');
  const q = params.get('q') || '';
  const sub = params.get('sub') || '';
  const sort = params.get('sort') || 'pop';
  const min = Number(params.get('min') || 0);
  const max = Number(params.get('max') || 0);
  const rate = Number(params.get('rate') || 0);
  const ship = params.get('ship') === '1';
  const cod = params.get('cod') === '1';
  const mall = params.get('mall') === '1';
  const stock = params.get('stock') === '1';
  const discount = params.get('discount') === '1';
  const flash = params.get('flash') === '1';
  const city = params.get('city') || '';
  const brand = params.get('brand') || '';
  const cat = data.categories.find((item) => item.slug === slug);
  const subItem = cat?.subs.find((item) => item.slug === sub);
  const heading = flashOnly
    ? 'Flash Sale'
    : subItem
      ? `${subItem.name} Price in Pakistan`
      : cat
        ? `${cat.name} Price in Pakistan`
        : q || 'Search';
  useTitle(heading);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  const base = visibleProducts(data).filter((product) => {
    if (flashOnly && !product.flash) return false;
    if (slug && product.category !== slug) return false;
    if (sub && product.sub !== sub) return false;
    if (q && !`${product.title} ${product.brand}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const brands = [...new Set(base.map((product) => product.brand))];
  let list = base.filter((product) => {
    const seller = sellerById(data, product.sellerId);
    if (brand && product.brand !== brand) return false;
    if (min && product.price < min) return false;
    if (max && product.price > max) return false;
    if (rate && product.rating < rate) return false;
    if (ship && !product.freeShipping) return false;
    if (cod && !product.cod) return false;
    if (mall && !product.mall) return false;
    if (stock && product.stock < 1) return false;
    if (discount && !(product.was > product.price)) return false;
    if (flash && !product.flash) return false;
    if (city && seller?.city !== city) return false;
    return true;
  });
  list = [...list].sort((a, b) => {
    if (sort === 'new') return b.createdAt - a.createdAt;
    if (sort === 'price') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'rating') return b.rating - a.rating;
    return b.sold - a.sold;
  });

  return (
    <div className="dz-wrap">
      <div className="dz-crumb">
        <Link to="/">Home</Link>
        {cat && (
          <>
            {' / '}
            {subItem ? <Link to={`/c/${cat.slug}`}>{cat.name}</Link> : cat.name}
          </>
        )}
        {subItem && <> / {subItem.name}</>}
        {flashOnly && <> / Flash Sale</>}
        {!cat && !flashOnly && <> / Search</>}
      </div>
      <div className="dz-list">
      <aside className="dz-filters">
        <h2>Category</h2>
        <CategoryMenu variant="side" />
        <label className="dz-field">Brand
          <select value={brand} onChange={(event) => set('brand', event.target.value)}>
            <option value="">All</option>
            {brands.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="dz-field">Min price
          <input className="dz-grow" type="number" value={params.get('min') || ''} onChange={(event) => set('min', event.target.value)} />
        </label>
        <label className="dz-field">Max price
          <input className="dz-grow" type="number" value={params.get('max') || ''} onChange={(event) => set('max', event.target.value)} />
        </label>
        <label className="dz-field">Rating
          <select value={rate ? String(rate) : ''} onChange={(event) => set('rate', event.target.value)}>
            <option value="">Any</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars and up</option>
            <option value="3">3 stars and up</option>
          </select>
        </label>
        <label className="dz-check"><input type="checkbox" checked={ship} onChange={(event) => set('ship', event.target.checked ? '1' : '')} /> Free shipping</label>
        <label className="dz-check"><input type="checkbox" checked={cod} onChange={(event) => set('cod', event.target.checked ? '1' : '')} /> Cash on delivery</label>
        <label className="dz-check"><input type="checkbox" checked={mall} onChange={(event) => set('mall', event.target.checked ? '1' : '')} /> Chinar Mall</label>
        <label className="dz-check"><input type="checkbox" checked={stock} onChange={(event) => set('stock', event.target.checked ? '1' : '')} /> In stock</label>
        <label className="dz-check"><input type="checkbox" checked={discount} onChange={(event) => set('discount', event.target.checked ? '1' : '')} /> On discount</label>
        <label className="dz-check"><input type="checkbox" checked={flash} onChange={(event) => set('flash', event.target.checked ? '1' : '')} /> Flash sale</label>
        <label className="dz-field">Ships from
          <select value={city} onChange={(event) => set('city', event.target.value)}>
            <option value="">Any city</option>
            {cities.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </aside>
      <div>
        <h1 className="dz-list-title">{heading}</h1>
        <div className="dz-toolbar">
          <strong>{list.length} items{q ? ` found for “${q}”` : ''}</strong>
          <select aria-label="Sort" value={sort} onChange={(event) => set('sort', event.target.value)}>
            <option value="pop">Best selling</option>
            <option value="new">Newest</option>
            <option value="price">Price low to high</option>
            <option value="price-desc">Price high to low</option>
            <option value="rating">Rating</option>
          </select>
        </div>
        {list.length === 0 ? (
          <div className="dz-empty"><h2>No products match</h2><p>Clear a filter or try another word.</p></div>
        ) : (
          <div className="dz-results">
            {list.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

export function Product() {
  const { id } = useParams();
  const data = useDaraz();
  const navigate = useNavigate();
  const t = useT();
  const product = findProduct(data, id);
  const seller = product ? sellerById(data, product.sellerId) : null;
  const [sel, setSel] = useState(() => (product ? defaultSelection(product) : {}));
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [more, setMore] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [text, setText] = useState('');
  const [question, setQuestion] = useState('');
  const [review, setReview] = useState({ rating: 0, text: '' });
  const [starFilter, setStarFilter] = useState(0);
  const user = currentUser(data);
  useTitle(product?.title || 'Product');

  useEffect(() => {
    if (product) {
      setSel(defaultSelection(product));
      setQty(1);
      setPhoto(0);
    }
  }, [id]);

  if (!product || !seller || !isLive(data, product)) {
    return <div className="dz-wrap dz-empty"><h2>This product is not available</h2><Link to="/">Back to home</Link></div>;
  }

  const price = unitPrice(product, sel);
  const was = product.was + selectionDelta(product, sel);
  const off = percentOff(price, was);
  const cat = data.categories.find((item) => item.slug === product.category);
  const sub = cat?.subs.find((item) => item.slug === product.sub);
  const productReviews = data.reviews.filter((item) => item.productId === product.id);
  const reviews = productReviews.filter((item) => !starFilter || item.rating === starFilter);
  const questions = data.questions.filter((item) => item.productId === product.id);
  const related = visibleProducts(data).filter((item) => item.sellerId === seller.id && item.id !== product.id).slice(0, 6);
  const thread = data.messages.filter((item) => item.sellerId === seller.id && item.userId === user?.id);
  const fee = product.freeShipping ? 0 : 150;

  return (
    <div className="dz-wrap">
      <div className="dz-crumb">
        <Link to="/">Home</Link> / <Link to={`/c/${product.category}`}>{cat?.name}</Link>
        {sub && <> / <Link to={`/c/${product.category}?sub=${sub.slug}`}>{sub.name}</Link></>}
        {' / '}{product.title}
      </div>
      <div className="dz-pdp-grid">
        <div className="dz-gallery">
          <Img src={product.images[photo] || product.images[0]} alt={product.title} />
          <div className="dz-thumbs">
            {product.images.map((src, index) => (
              <button type="button" key={src + index} className={index === photo ? 'on' : ''} onClick={() => setPhoto(index)}>
                <Img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="dz-buy">
          <h1>{product.title}</h1>
          <div className="dz-meta">
            <Stars value={product.rating} />
            <span>{product.rating} · {product.reviewCount} ratings</span>
            <span>{product.sold} sold</span>
            <button type="button" className="dz-btn ghost" onClick={() => toggleWish(product.id)}>{wished(data, product.id) ? 'Saved' : 'Wishlist'}</button>
          </div>
          <div>Brand <Link className="dz-brandlink" to={`/search?q=${encodeURIComponent(product.brand)}`}>{product.brand}</Link></div>
          {product.flash && (
            <div className="dz-sale">
              <span>Sale {money(price)}</span>
              <Countdown end={data.flashEnds} />
            </div>
          )}
          <div className="dz-price">{money(price)}</div>
          <div className="dz-was">{off > 0 && <s>{money(was)}</s>} {off > 0 && <span>-{off}%</span>}</div>
          {product.optionGroups.map((group) => (
            <div className="dz-opt" key={group.name} role="radiogroup" aria-label={group.name}>
              <p>{group.name}</p>
              <div className="dz-chips">
                {group.values.map((value) => (
                  <label key={value.label} className={sel[group.name] === value.label ? 'on' : ''}>
                    <input
                      type="radio"
                      name={`${product.id}-${group.name}`}
                      checked={sel[group.name] === value.label}
                      onChange={() => setSel({ ...sel, [group.name]: value.label })}
                    />
                    {value.label}{value.delta ? ` +${money(value.delta)}` : ''}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="dz-opt">
            <p>Quantity {product.stock < 8 && <span className="dz-warn">Only {product.stock} left</span>}</p>
            <Qty value={qty} max={product.stock} onChange={setQty} />
          </div>
          <div className="dz-actions">
            <button
              type="button"
              className="dz-btn blue"
              onClick={() => {
                if (!user) {
                  setBuyNow(product.id, sel, qty);
                  navigate(`/login?next=${encodeURIComponent('/checkout?mode=buy')}`);
                  return;
                }
                setBuyNow(product.id, sel, qty);
                navigate('/checkout?mode=buy');
              }}
            >{t('buy')}</button>
            <button type="button" className="dz-btn" onClick={() => addToCart(product.id, sel, qty)}>{t('add')}</button>
          </div>
        </div>
        <aside className="dz-side">
          <h3>Delivery</h3>
          <p className="dz-inline">{data.shipCity} <button type="button" className="dz-btn line dz-mini" onClick={() => setCityOpen(true)}>Change</button></p>
          <p>{fee === 0 ? 'Free shipping' : `Standard delivery ${money(fee)}`}</p>
          <p>Get by {eta(fee === 0 ? 3 : 4)} – {eta(6)}</p>
          {product.cod && <p>Cash on delivery available</p>}
          <h3>Returns</h3>
          <p>14 days to request a return after delivery</p>
          <h3>Warranty</h3>
          <p>{product.warranty}</p>
          <div className="dz-seller">
            <p>Sold by <Link to={`/store/${seller.slug}`}><strong>{seller.name}</strong></Link></p>
            {seller.mall && <span className="dz-tag">Mall</span>}
            <div className="dz-stats">
              <div><strong>{seller.positive}%</strong>Positive</div>
              <div><strong>{seller.shipOnTime}%</strong>Ship on time</div>
              <div><strong>{seller.responseRate}%</strong>Chat reply</div>
            </div>
            <div className="dz-inline">
              <button type="button" className="dz-btn ghost" onClick={() => setChat(true)}>Chat</button>
              <Link className="dz-btn line" to={`/store/${seller.slug}`}>Go to store</Link>
            </div>
          </div>
        </aside>
      </div>

      <section className="dz-block">
        <h2>Product details of {product.title}</h2>
        <ul>
          {(more ? product.highlights : product.highlights.slice(0, 3)).map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p>{product.description}</p>
        <dl className="dz-specs">
          {product.specs.map(([label, value]) => (
            <span key={label} style={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </span>
          ))}
        </dl>
        {product.highlights.length > 3 && (
          <button type="button" className="dz-btn line" onClick={() => setMore((value) => !value)}>{more ? 'View less' : 'View more'}</button>
        )}
      </section>

      <section className="dz-block">
        <h2>Ratings & reviews</h2>
        <div className="dz-reviews">
          <div className="dz-breakdown">
            <div className="dz-score">{product.rating || '–'}</div>
            <Stars value={product.rating} />
            <p className="dz-breakdown-total">{product.reviewCount} ratings</p>
            <div className="dz-breakdown-filter" role="group" aria-label="Filter reviews by stars">
              <button
                type="button"
                className={starFilter ? 'dz-breakdown-all' : 'dz-breakdown-all on'}
                aria-pressed={starFilter === 0}
                onClick={() => setStarFilter(0)}
              >
                All
              </button>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = productReviews.filter((item) => item.rating === star).length;
                const share = productReviews.length ? count / productReviews.length : 0;
                const selected = starFilter === star;
                const quiet = count === 0;
                return (
                  <button
                    type="button"
                    key={star}
                    className={selected ? 'dz-breakdown-row on' : 'dz-breakdown-row'}
                    aria-pressed={selected}
                    disabled={quiet}
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}, ${count} ${count === 1 ? 'rating' : 'ratings'}${quiet ? ', none to show' : ''}`}
                    onClick={() => setStarFilter(selected ? 0 : star)}
                  >
                    <span className="dz-breakdown-label">
                      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                        <path fill="currentColor" d="M12 2.8 14.6 8l5.8.8-4.2 4.1 1 5.7L12 15.8 6.8 18.6l1-5.7L3.6 8.8 9.4 8 12 2.8z" />
                      </svg>
                      {star}
                    </span>
                    <span className="dz-breakdown-track" aria-hidden="true">
                      <span className="dz-breakdown-fill" style={{ width: `${share * 100}%` }} />
                    </span>
                    <span className="dz-breakdown-n">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            {user && (
              <form
                className="dz-field"
                onSubmit={(event) => {
                  event.preventDefault();
                  const rating = Number(review.rating);
                  if (rating < 1 || rating > 5) return;
                  addReview({ productId: product.id, rating, text: review.text });
                  setReview({ rating: 0, text: '' });
                }}
              >
                <span>Your rating</span>
                <StarRating value={review.rating} onChange={(rating) => setReview({ ...review, rating })} />
                <textarea className="dz-grow" rows={3} value={review.text} onChange={(event) => setReview({ ...review, text: event.target.value })} placeholder="How was the product?" />
                <button className="dz-btn" type="submit" disabled={!review.rating}>Publish review</button>
              </form>
            )}
            {reviews.map((item) => (
              <article key={item.id} className="dz-review">
                <Stars value={item.rating} />
                <p>{item.text}</p>
                <div className="who">{item.userName} · {formatWhen(item.createdAt)}</div>
                {item.reply && <div className="dz-reply">Seller: {item.reply}</div>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dz-block">
        <h2>Questions about this product</h2>
        <form
          className="dz-ask"
          onSubmit={(event) => {
            event.preventDefault();
            askQuestion(product.id, question);
            setQuestion('');
          }}
        >
          <label className="dz-field">Ask the seller
            <textarea className="dz-grow" rows={3} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Size, colour, dispatch, or what is in the box" />
          </label>
          <button className="dz-btn" type="submit">Ask</button>
        </form>
        {questions.map((item) => (
          <article key={item.id} className="dz-review">
            <p>{item.text}</p>
            <div className="who">{item.userName}</div>
            {item.answer && <div className="dz-reply">{item.answer}</div>}
          </article>
        ))}
      </section>

      {related.length > 0 && (
        <section className="dz-section">
          <div className="dz-section-head"><h2>More from {seller.name}</h2></div>
          <div className="dz-row">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      )}

      {cityOpen && (
        <Modal title="Delivery city" onClose={() => setCityOpen(false)}>
          <div className="dz-chips">
            {cities.map((item) => (
              <button type="button" key={item} className={data.shipCity === item ? 'on' : ''} onClick={() => { setShipCity(item); setCityOpen(false); }}>{item}</button>
            ))}
          </div>
        </Modal>
      )}
      {chat && (
        <div className="dz-chat">
          <header>
            <Img src={product.images[0]} alt="" />
            <div>
              <strong>{seller.name}</strong>
              <small>{product.title}</small>
            </div>
            <button type="button" onClick={() => setChat(false)} aria-label="Close chat">×</button>
          </header>
          <div className="log">
            {thread.map((item) => (
              <div key={item.id} className={`bubble ${item.from === 'buyer' ? 'mine' : ''}`}>
                {item.text}
                <small>{item.from === 'buyer' ? 'You' : seller.name} · {formatWhen(item.createdAt)}</small>
              </div>
            ))}
            {thread.length === 0 && <p>Ask about size, colour or dispatch for {product.title}.</p>}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage({ sellerId: seller.id, text, productId: product.id });
              setText('');
            }}
          >
            <input className="dz-grow" value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message" aria-label="Message" />
            <button className="dz-btn dz-chat-send" type="submit">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                <path d="M4 12 20 5l-6 15-2.3-6.3L4 12z" />
                <path d="m11.7 13.7 8.3-8.7" />
              </svg>
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function Cart() {
  const data = useDaraz();
  const lines = cartLines(data);
  useTitle('Cart');
  const groups = new Map();
  lines.forEach((line) => {
    const view = lineView(data, line);
    if (!groups.has(view.sellerId)) groups.set(view.sellerId, []);
    groups.get(view.sellerId).push({ line, view });
  });
  const selected = lines.filter((line) => line.selected !== false);
  const subtotal = selected.reduce((sum, line) => sum + lineView(data, line).price * line.qty, 0);
  const allOn = lines.length > 0 && lines.every((line) => line.selected !== false);

  return (
    <div className="dz-wrap dz-cartpage">
      <div className="dz-seller-block">
        <label className="dz-check">
          <input type="checkbox" checked={allOn} onChange={(event) => toggleAllCart(event.target.checked)} />
          Select all ({lines.length})
        </label>
        {lines.length === 0 && <div className="dz-empty"><h2>Your cart is empty</h2><Link className="dz-btn" to="/">Continue shopping</Link></div>}
        {[...groups.entries()].map(([sellerId, rows]) => {
          const seller = sellerById(data, sellerId);
          return (
            <div key={sellerId || 'gone'}>
              <strong>{seller ? <Link to={`/store/${seller.slug}`}>{seller.name}</Link> : 'Store'}</strong>
              {rows.map(({ line, view }) => (
                <div className="dz-line" key={line.productId + line.variantLabel}>
                  <input type="checkbox" checked={line.selected !== false} onChange={(event) => toggleCartSelected(line.productId, line.variantLabel, event.target.checked)} />
                  <Img src={view.image} alt="" />
                  <div>
                    <Link to={`/p/${line.productId}`}>{view.title}</Link>
                    {line.variantLabel && <div className="dz-was">{line.variantLabel}</div>}
                    <div className="dz-price">{money(view.price)}</div>
                    <Qty value={line.qty} max={view.product?.stock || line.qty} onChange={(qty) => updateCartQty(line.productId, line.variantLabel, qty)} />
                  </div>
                  <button type="button" className="dz-btn ghost" onClick={() => removeCartLine(line.productId, line.variantLabel)}>Remove</button>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <aside className="dz-summary">
        <h2>Order summary</h2>
        <div className="row"><span>Subtotal ({selected.length})</span><span>{money(subtotal)}</span></div>
        <p>Shipping is calculated at checkout. Free over {money(2500)}.</p>
        <Link className={`dz-btn block ${selected.length ? '' : 'ghost'}`} to="/checkout" onClick={(event) => { if (!selected.length) event.preventDefault(); }}>Checkout</Link>
      </aside>
    </div>
  );
}

function AddressFields({ value, onChange }) {
  return (
    <div className="dz-form-grid">
      <label className="dz-field">Full name<input className="dz-grow" value={value.name} onChange={(event) => onChange({ ...value, name: event.target.value })} /></label>
      <label className="dz-field">Phone<input className="dz-grow" value={value.phone} onChange={(event) => onChange({ ...value, phone: event.target.value })} /></label>
      <label className="dz-field">City
        <select value={value.city} onChange={(event) => onChange({ ...value, city: event.target.value })}>
          {cities.map((city) => <option key={city}>{city}</option>)}
        </select>
      </label>
      <label className="dz-field">Area<input className="dz-grow" value={value.area} onChange={(event) => onChange({ ...value, area: event.target.value })} /></label>
      <label className="dz-field full">Address<input className="dz-grow" value={value.line} onChange={(event) => onChange({ ...value, line: event.target.value })} /></label>
      <label className="dz-check"><input type="checkbox" checked={value.isDefault} onChange={(event) => onChange({ ...value, isDefault: event.target.checked })} /> Default address</label>
    </div>
  );
}

const blankAddress = { name: '', phone: '', city: 'Karachi', area: '', line: '', label: 'Home', isDefault: true };

function CoIcon({ name }) {
  const props = {
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    'aria-hidden': true,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  if (name === 'pin') {
    return (
      <svg {...props}>
        <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    );
  }
  if (name === 'box') {
    return (
      <svg {...props}>
        <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9z" />
        <path d="M12 12 3.5 7.7M12 12l8.5-4.3M12 12v9" />
      </svg>
    );
  }
  if (name === 'fast') {
    return (
      <svg {...props}>
        <path d="M3 16h13l3-5h2" />
        <path d="M6 16v-4h7l2 4" />
        <circle cx="7.5" cy="17.5" r="1.5" />
        <circle cx="16.5" cy="17.5" r="1.5" />
        <path d="M4 8h5" />
      </svg>
    );
  }
  if (name === 'cash') {
    return (
      <svg {...props}>
        <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
        <circle cx="12" cy="12" r="2.2" />
        <path d="M6 9.5v.01M18 14.5v.01" />
      </svg>
    );
  }
  if (name === 'phone') {
    return (
      <svg {...props}>
        <rect x="7" y="2.5" width="10" height="19" rx="2" />
        <path d="M11 18.5h2" />
      </svg>
    );
  }
  if (name === 'wallet') {
    return (
      <svg {...props}>
        <rect x="2.5" y="6" width="19" height="13" rx="1.5" />
        <path d="M2.5 10h19" />
        <circle cx="16.5" cy="14.5" r="1" />
      </svg>
    );
  }
  if (name === 'card') {
    return (
      <svg {...props}>
        <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
        <path d="M2.5 9.5h19M6 14.5h4" />
      </svg>
    );
  }
  if (name === 'tag') {
    return (
      <svg {...props}>
        <path d="M3 12.5 11.5 4H20v8.5L11.5 21 3 12.5z" />
        <circle cx="15.5" cy="8.5" r="1" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M6 7h15l-1.5 9h-12z" />
      <path d="M6 7 5 4H2" />
      <circle cx="9" cy="20" r="1.2" />
      <circle cx="17" cy="20" r="1.2" />
    </svg>
  );
}

export function Checkout() {
  const data = useDaraz();
  const user = currentUser(data);
  const navigate = useNavigate();
  const location = useLocation();
  const mode = new URLSearchParams(location.search).get('mode');
  useTitle('Checkout');
  const addresses = user ? data.addresses[user.id] || [] : [];
  const [addressId, setAddressId] = useState(addresses.find((item) => item.isDefault)?.id || addresses[0]?.id || '');
  const [adding, setAdding] = useState(addresses.length === 0);
  const [draft, setDraft] = useState(blankAddress);
  const [method, setMethod] = useState('standard');
  const [pay, setPay] = useState('cod');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [wallet, setWallet] = useState(user?.phone || '');
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');

  const lines = mode === 'buy' ? (data.buyNow ? [data.buyNow] : []) : cartLines(data).filter((line) => line.selected !== false);
  const items = lines.map((line) => {
    const view = lineView(data, line);
    return { ...view, qty: line.qty, price: view.price, sellerId: view.sellerId };
  }).filter((item) => item.product);

  if (!user) {
    return (
      <div className="dz-wrap dz-empty">
        <h2>Log in to check out</h2>
        <Link className="dz-btn" to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}>Login</Link>
      </div>
    );
  }
  if (user.role !== 'admin' && !user.sellerId && (!String(user.phone || '').trim() || addresses.length === 0)) {
    return (
      <div className="dz-wrap dz-empty">
        <h2>Add a phone and address before checkout</h2>
        <Link className="dz-btn" to="/account/details">Add phone and address</Link>
      </div>
    );
  }
  if (!items.length) {
    return <div className="dz-wrap dz-empty"><h2>Nothing to check out</h2><Link to="/cart">Back to cart</Link></div>;
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const quote = code.trim().length >= 4 ? quoteVoucher(code, items) : { discount: 0, shipOff: 0 };
  const discount = quote.discount || 0;
  const shipping = shippingFee(items, subtotal, discount, method, quote.shipOff || 0);

  const payOptions = [
    ['cod', 'Cash on delivery', 'cash'],
    ['jazzcash', 'JazzCash', 'phone'],
    ['easypaisa', 'EasyPaisa', 'wallet'],
    ['card', 'Debit / credit card', 'card'],
  ];

  return (
    <div className="dz-wrap dz-cartpage dz-checkout">
      <div className="dz-co-main">
        <section className="dz-co-card">
          <div className="dz-co-head">
            <span className="dz-co-mark"><CoIcon name="pin" /></span>
            <h2>Delivery address</h2>
          </div>
          {addresses.map((address) => (
            <label key={address.id} className={`dz-co-choice ${addressId === address.id ? 'on' : ''}`}>
              <input type="radio" name="addr" checked={addressId === address.id} onChange={() => setAddressId(address.id)} />
              <span className="dz-co-copy">
                <strong>{address.name}</strong>
                <span>{address.phone}</span>
                <span>{address.line}, {address.area}, {address.city}</span>
              </span>
            </label>
          ))}
          <button type="button" className="dz-btn ghost" onClick={() => setAdding((value) => !value)}>{adding ? 'Close' : 'Add address'}</button>
          {adding && (
            <form
              className="dz-co-form"
              onSubmit={(event) => {
                event.preventDefault();
                const id = saveAddress(draft);
                if (id) {
                  setAddressId(id);
                  setAdding(false);
                  setDraft(blankAddress);
                }
              }}
            >
              <AddressFields value={draft} onChange={setDraft} />
              <button className="dz-btn" type="submit">Save address</button>
            </form>
          )}
        </section>
        <section className="dz-co-card">
          <div className="dz-co-head">
            <span className="dz-co-mark"><CoIcon name="box" /></span>
            <h2>Delivery option</h2>
          </div>
          <label className={`dz-co-choice ${method === 'standard' ? 'on' : ''}`}>
            <input type="radio" name="ship" checked={method === 'standard'} onChange={() => setMethod('standard')} />
            <span className="dz-co-mark"><CoIcon name="box" /></span>
            <span className="dz-co-copy">
              <strong>Standard</strong>
              <span>Get by {eta(4)}</span>
              <span>{money(150)} before free-shipping rules</span>
            </span>
          </label>
          <label className={`dz-co-choice ${method === 'express' ? 'on' : ''}`}>
            <input type="radio" name="ship" checked={method === 'express'} onChange={() => setMethod('express')} />
            <span className="dz-co-mark"><CoIcon name="fast" /></span>
            <span className="dz-co-copy">
              <strong>Express</strong>
              <span>Get by {eta(2)}</span>
              <span>{money(290)}</span>
            </span>
          </label>
        </section>
        <section className="dz-co-card">
          <div className="dz-co-head">
            <span className="dz-co-mark"><CoIcon name="card" /></span>
            <h2>Payment</h2>
          </div>
          <div className="dz-co-pay">
            {payOptions.map(([id, label, icon]) => (
              <label key={id} className={`dz-co-choice ${pay === id ? 'on' : ''}`}>
                <input type="radio" name="pay" checked={pay === id} onChange={() => setPay(id)} />
                <span className="dz-co-mark"><CoIcon name={icon} /></span>
                <span>{label}</span>
              </label>
            ))}
          </div>
          {(pay === 'jazzcash' || pay === 'easypaisa') && (
            <label className="dz-field">Mobile account<input className="dz-grow" value={wallet} onChange={(event) => setWallet(event.target.value)} /></label>
          )}
          {pay === 'card' && (
            <div className="dz-form-grid">
              <label className="dz-field full">Card number<input className="dz-grow" value={card.number} onChange={(event) => setCard({ ...card, number: event.target.value })} placeholder="4242 4242 4242 4242" /></label>
              <label className="dz-field">Expiry<input value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} placeholder="12/28" /></label>
              <label className="dz-field">CVV<input value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value })} placeholder="123" /></label>
            </div>
          )}
          <label className="dz-field">Note for the seller<textarea className="dz-grow" rows={2} value={note} onChange={(event) => setNote(event.target.value)} /></label>
        </section>
      </div>
      <aside className="dz-summary dz-co-summary">
        <div className="dz-co-head">
          <span className="dz-co-mark"><CoIcon name="bag" /></span>
          <h2>Summary</h2>
        </div>
        {items.map((item) => (
          <div className="dz-co-item" key={item.product.id + item.price}>
            <Img src={item.image} alt="" />
            <span className="dz-co-item-title">{item.title} × {item.qty}</span>
            <span>{money(item.price * item.qty)}</span>
          </div>
        ))}
        <label className="dz-co-voucher">
          <span className="dz-co-mark"><CoIcon name="tag" /></span>
          <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Voucher" aria-label="Voucher" />
        </label>
        {quote.error && <p className="dz-warn">{quote.error}</p>}
        <div className="row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="row"><span>Shipping</span><span>{money(shipping)}</span></div>
        <div className="row"><span>Discount</span><span>-{money(discount)}</span></div>
        <div className="row dz-total"><span>Total</span><span>{money(subtotal - discount + shipping)}</span></div>
        <p>Try CHINAR10, WELCOME, FREESHIP, TECH10 or GLOW20.</p>
        <button
          type="button"
          className="dz-btn block dz-co-place"
          onClick={() => {
            if (pay === 'card' && card.number.replace(/\s/g, '').length < 12) return;
            if ((pay === 'jazzcash' || pay === 'easypaisa') && wallet.trim().length < 10) return;
            const payment = { method: pay };
            if (pay === 'card') payment.last4 = card.number.replace(/\s/g, '').slice(-4);
            if (pay === 'jazzcash' || pay === 'easypaisa') payment.phone = wallet.trim();
            const id = placeOrder({ addressId, payment, voucherCode: code, note, mode: mode === 'buy' ? 'buy' : 'cart', method });
            if (id) navigate(`/account/orders/${id}`);
          }}
        >
          <CoIcon name="bag" />
          Place order
        </button>
      </aside>
    </div>
  );
}

export function StorePage() {
  const { slug } = useParams();
  const data = useDaraz();
  const user = currentUser(data);
  const seller = data.sellers.find((item) => item.slug === slug);
  const [tab, setTab] = useState('products');
  useTitle(seller?.name || 'Store');
  if (!seller || seller.status !== 'active') {
    return <div className="dz-wrap dz-empty"><h2>This store is not open</h2></div>;
  }
  const products = visibleProducts(data).filter((product) => product.sellerId === seller.id);
  const following = user && (data.follows[user.id] || []).includes(seller.id);
  return (
    <div className="dz-wrap">
      <div className="dz-store-banner" style={{ backgroundImage: `url(${seller.banner})` }} />
      <div className="dz-store-head">
        <Img className="dz-store-logo" src={seller.logo} alt="" />
        <h1 className="dz-store-name">{seller.name} {seller.mall && <span className="dz-tag">Mall</span>}</h1>
        <p className="dz-store-meta">{seller.positive}% positive · {seller.followers.toLocaleString('en')} followers · {seller.city}</p>
        <button type="button" className="dz-btn dz-store-follow" onClick={() => toggleFollow(seller.id)}>
          {following ? (
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5 9.2 17 19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="10" cy="8" r="3" />
              <path d="M4.5 19a5.5 5.5 0 0 1 11 0" />
              <path d="M18 8v6M15 11h6" />
            </svg>
          )}
          {following ? 'Following' : 'Follow'}
        </button>
      </div>
      <div className="dz-inline" style={{ marginBottom: 10 }}>
        <button type="button" className={`dz-btn ${tab === 'products' ? '' : 'ghost'}`} onClick={() => setTab('products')}>All products</button>
        <button type="button" className={`dz-btn ${tab === 'about' ? '' : 'ghost'}`} onClick={() => setTab('about')}>Store profile</button>
      </div>
      {tab === 'products' ? (
        <div className="dz-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <section className="dz-panel">
          <p>{seller.description}</p>
          <p>Joined {seller.joined}. Ships on time {seller.shipOnTime}%.</p>
        </section>
      )}
    </div>
  );
}

function afterLogin(user, navigate, next) {
  if (!user.sellerId && user.role !== 'admin') {
    const data = getState();
    const addresses = data.addresses[user.id] || [];
    if (!user.phone || !addresses.length) {
      navigate('/account/details');
      return;
    }
  }
  if (next) {
    navigate(next);
    return;
  }
  if (user.role === 'admin') navigate('/admin');
  else if (user.sellerId) navigate('/seller');
  else navigate('/');
}

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const next = new URLSearchParams(location.search).get('next');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  useTitle('Login');
  return (
    <div className="dz-wrap">
      <form
        className="dz-auth"
        onSubmit={(event) => {
          event.preventDefault();
          const user = login(email, password);
          if (user) afterLogin(user, navigate, next);
        }}
      >
        <h1>Welcome to Chinar. Log in.</h1>
        <label className="dz-field">Email<input className="dz-grow" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="dz-field">Password<input className="dz-grow" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="dz-btn block" type="submit">Login</button>
        <p>New here? <Link className="dz-brandlink" to="/signup">Sign up</Link></p>
      </form>
    </div>
  );
}

export function Signup() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const from = (params.get('from') || '').trim();
  const store = (params.get('store') || '').trim();
  const city = (params.get('city') || '').trim();
  const invited = Boolean(from || store);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', city: 'Karachi', area: '', line: '' });
  useTitle('Sign up');
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const inviteLine = referralInvite({ from, store, city });
  return (
    <div className="dz-wrap">
      {invited && (
        <section className="dz-invite">
          <div className="dz-invite-bar">
            <img src="/chinar-logo.png" alt="Chinar" />
          </div>
          <div className="dz-invite-body">
            <h1>You are invited to Chinar</h1>
            <p>{inviteLine}</p>
          </div>
        </section>
      )}
      <form
        className="dz-auth"
        onSubmit={(event) => {
          event.preventDefault();
          const user = signup({ ...form, address: form });
          if (user) navigate('/');
        }}
      >
        <h1>Create your Chinar account</h1>
        <label className="dz-field">Name<input className="dz-grow" value={form.name} onChange={set('name')} /></label>
        <label className="dz-field">Email<input className="dz-grow" value={form.email} onChange={set('email')} /></label>
        <label className="dz-field">Phone<input className="dz-grow" required value={form.phone} onChange={set('phone')} /></label>
        <label className="dz-field">City
          <select value={form.city} onChange={set('city')}>{cities.map((city) => <option key={city}>{city}</option>)}</select>
        </label>
        <label className="dz-field">Area<input className="dz-grow" required value={form.area} onChange={set('area')} /></label>
        <label className="dz-field">Street address<input className="dz-grow" required value={form.line} onChange={set('line')} /></label>
        <label className="dz-field">Password<input className="dz-grow" type="password" value={form.password} onChange={set('password')} /></label>
        <button className="dz-btn block" type="submit">Sign up</button>
      </form>
    </div>
  );
}

export function Help() {
  const [open, setOpen] = useState(0);
  const [topic, setTopic] = useState('Delivery');
  const [message, setMessage] = useState('');
  useTitle('Help');
  const faqs = [
    ['Where is my order?', 'Open My orders. Each item shows Pending, Processing, Shipped or Delivered. The seller moves it forward.'],
    ['How do returns work?', 'Delivered items can be returned within 14 days from the order page. The seller accepts or declines.'],
    ['Which vouchers work?', 'CHINAR10, WELCOME, FREESHIP, TECH10 (TechNest only) and GLOW20 (Glow Bar only).'],
    ['Is payment real?', 'No. Card, JazzCash, EasyPaisa and cash on delivery are recorded in this browser. Nothing is charged.'],
  ];
  return (
    <div className="dz-wrap" style={{ display: 'grid', gap: 12 }}>
      <section className="dz-panel">
        <h2>Help center</h2>
        {faqs.map(([q, a], index) => (
          <div key={q} className="dz-review">
            <button type="button" className="dz-btn ghost" onClick={() => setOpen(open === index ? -1 : index)}>{q}</button>
            {open === index && <p>{a}</p>}
          </div>
        ))}
      </section>
      <form
        className="dz-panel"
        onSubmit={(event) => {
          event.preventDefault();
          submitTicket({ topic, message });
          setMessage('');
        }}
      >
        <h2>Contact us</h2>
        <label className="dz-field">Topic
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            {['Delivery', 'Payment', 'Return', 'Seller', 'Other'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="dz-field">Message<textarea className="dz-grow" rows={4} value={message} onChange={(event) => setMessage(event.target.value)} /></label>
        <button className="dz-btn" type="submit">Send</button>
      </form>
    </div>
  );
}

export function Sell() {
  const data = useDaraz();
  const user = currentUser(data);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', owner: user?.name || '', email: user?.email || '', password: '', phone: user?.phone || '',
    city: 'Karachi', area: '', address: '', payouts: [{ method: 'Bank transfer', account: '' }], description: '',
  });
  useTitle('Sell on Chinar');
  const showForm = !user?.sellerId && user?.role !== 'admin';
  return (
    <div className="dz-sell">
      <header className="dz-sell-head">
        <h1>Sell on Chinar</h1>
        <p>Sell on Chinar opens this signup form. You do not need an existing seller account. Fill in the store, the owner, a phone number, the city and area, the pickup address, how you want to be paid, and a short description. If you are not logged in, the email and password on the form become your seller login.</p>
        <ul>
          <li>A new store is added in this browser and opens in Seller Center.</li>
          <li>Mall badges stay with the original mall stores.</li>
          <li>Admin can suspend a store. Suspended products leave the shop.</li>
        </ul>
      </header>
      <div className="dz-sell-main">
        {user?.sellerId && <Link className="dz-btn" to="/seller">Go to Seller Center</Link>}
        {user?.role === 'admin' && <p className="dz-sell-status">This account moderates the shop and cannot open a store.</p>}
        {showForm && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const id = openStore(form);
              if (id) navigate('/seller');
            }}
          >
            <p className="dz-sell-note">All fields are required.</p>
            <fieldset className="dz-sell-group">
              <legend>Store</legend>
              <div className="dz-sell-grid">
                <label className="dz-field dz-sell-span">Store name
                  <input className="dz-grow" name="name" required autoComplete="organization" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </label>
              </div>
            </fieldset>
            <fieldset className="dz-sell-group">
              <legend>Contact and pickup</legend>
              <div className="dz-sell-grid">
                <label className="dz-field">Owner
                  <input className="dz-grow" name="owner" required autoComplete="name" value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value })} />
                </label>
                <label className="dz-field">Phone
                  <input className="dz-grow" name="phone" required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                </label>
                {!user && <label className="dz-field">Email
                  <input className="dz-grow" name="email" required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                </label>}
                {!user && <label className="dz-field">Password
                  <input className="dz-grow" name="password" required type="password" minLength={6} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                  <span className="dz-sell-help">At least 6 characters.</span>
                </label>}
                <label className="dz-field">City
                  <select name="city" required autoComplete="address-level2" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}>
                    {cities.map((city) => <option key={city}>{city}</option>)}
                  </select>
                </label>
                <label className="dz-field">Area
                  <input className="dz-grow" name="area" required autoComplete="address-level3" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} />
                </label>
                <label className="dz-field dz-sell-span">Pickup address
                  <input className="dz-grow" name="address" required autoComplete="street-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
                </label>
              </div>
            </fieldset>
            <fieldset className="dz-sell-group">
              <legend>Payout</legend>
              <p className="dz-sell-help">Add every way the store should be paid. Each one needs an account.</p>
              <PayoutEditor payouts={form.payouts} onChange={(payouts) => setForm({ ...form, payouts })} />
            </fieldset>
            <fieldset className="dz-sell-group">
              <legend>About</legend>
              <div className="dz-sell-grid">
                <label className="dz-field dz-sell-span">About the store
                  <textarea className="dz-grow" name="description" required rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                </label>
              </div>
            </fieldset>
            <div className="dz-sell-actions">
              <button className="dz-btn" type="submit">Create store</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function needUser(user) {
  if (user) return null;
  return <div className="dz-wrap dz-empty"><h2>Log in to see your account</h2><Link className="dz-btn" to="/login?next=/account">Login</Link></div>;
}

export function Account() {
  const data = useDaraz();
  const user = currentUser(data);
  const location = useLocation();
  const rest = location.pathname.replace('/account', '').replace(/^\//, '');
  useTitle('My account');
  const gate = needUser(user);
  if (gate) return gate;
  const [section, id] = rest.split('/');
  const addresses = data.addresses[user.id] || [];
  const needsDetails = user.role !== 'admin' && !user.sellerId && (!String(user.phone || '').trim() || addresses.length === 0);
  if (needsDetails && section !== 'details') {
    return <div className="dz-wrap"><BuyerDetails /></div>;
  }
  return (
    <div className="dz-wrap dz-acct">
      <aside className="dz-filters dz-aside">
        <h2>Manage my account</h2>
        <Link className={!section ? 'on' : ''} to="/account">Profile</Link>
        <Link className={section === 'orders' ? 'on' : ''} to="/account/orders">My orders</Link>
        <Link className={section === 'returns' ? 'on' : ''} to="/account/returns">My returns</Link>
        <Link className={section === 'reviews' ? 'on' : ''} to="/account/reviews">My reviews</Link>
        <Link className={section === 'questions' ? 'on' : ''} to="/account/questions">My questions</Link>
        <Link className={section === 'wishlist' ? 'on' : ''} to="/account/wishlist">Wishlist</Link>
        <Link className={section === 'address' ? 'on' : ''} to="/account/address">Address book</Link>
        <Link className={section === 'vouchers' ? 'on' : ''} to="/account/vouchers">Vouchers</Link>
        <Link className={section === 'inbox' ? 'on' : ''} to="/account/inbox">Messages</Link>
        <Link className={section === 'notifications' ? 'on' : ''} to="/account/notifications">Notifications</Link>
      </aside>
      <div>
        {section === 'orders' && id && <OrderDetail id={id} />}
        {section === 'orders' && !id && <OrderList />}
        {section === 'returns' && <Returns />}
        {section === 'reviews' && <MyReviews />}
        {section === 'questions' && <MyQuestions />}
        {section === 'details' && <BuyerDetails />}
        {section === 'wishlist' && <Wishlist />}
        {section === 'address' && <AddressBook />}
        {section === 'vouchers' && <VoucherBook />}
        {section === 'inbox' && <BuyerInbox />}
        {section === 'notifications' && <Notes />}
        {!section && (
          <>
            <Profile />
            {(user.role === 'admin' || user.role === 'seller' || user.sellerId) && <LoginDetails email={user.email} />}
          </>
        )}
      </div>
    </div>
  );
}

function LoginDetails({ email }) {
  const [nextEmail, setNextEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  return (
    <form
      className="dz-panel"
      onSubmit={(event) => {
        event.preventDefault();
        const saved = updateCredentials({ email: nextEmail, currentPassword, newPassword });
        if (saved) {
          setNextEmail('');
          setCurrentPassword('');
          setNewPassword('');
        }
      }}
    >
      <h2>Login details</h2>
      <p className="dz-desk-note">Current email: {email}</p>
      <label className="dz-field">
        New email
        <input className="dz-grow" type="email" autoComplete="email" value={nextEmail} onChange={(event) => setNextEmail(event.target.value)} placeholder="Leave blank to keep this email" />
      </label>
      <label className="dz-field">
        Current password (required)
        <input className="dz-grow" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
      </label>
      <label className="dz-field">
        New password
        <input className="dz-grow" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
      </label>
      <p className="dz-desk-note">A blank new password leaves your password as it is. A blank new email leaves your email as it is.</p>
      <button className="dz-btn" type="submit">Save login details</button>
    </form>
  );
}

function Profile() {
  const user = currentUser();
  const [form, setForm] = useState({ name: user.name, phone: user.phone, password: '' });
  return (
    <form
      className="dz-panel"
      onSubmit={(event) => {
        event.preventDefault();
        updateProfile(form);
        setForm({ ...form, password: '' });
      }}
    >
      <h2>My profile</h2>
      <label className="dz-field">Name<input className="dz-grow" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label className="dz-field">Email<input className="dz-grow" value={user.email} disabled /></label>
      <label className="dz-field">Phone<input className="dz-grow" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
      <label className="dz-field">New password<input className="dz-grow" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Leave blank to keep" /></label>
      <button className="dz-btn" type="submit">Save changes</button>
    </form>
  );
}

function OrderList() {
  const data = useDaraz();
  const user = currentUser(data);
  const orders = data.orders.filter((order) => order.userId === user.id);
  if (!orders.length) return <div className="dz-empty"><h2>No orders yet</h2></div>;
  return (
    <div className="dz-panel">
      <h2>My orders</h2>
      {orders.map((order) => (
        <Link key={order.id} to={`/account/orders/${order.id}`} className="dz-review" style={{ display: 'block' }}>
          <strong>{order.id}</strong> · {formatWhen(order.createdAt)} · {money(order.total)}
          <div>{order.items.map((item) => statusLabel(item.status)).join(', ')}</div>
        </Link>
      ))}
    </div>
  );
}

function OrderDetail({ id }) {
  const data = useDaraz();
  const user = currentUser(data);
  const order = data.orders.find((item) => item.id === id && item.userId === user.id);
  const [reason, setReason] = useState('');
  const [itemId, setItemId] = useState('');
  if (!order) return <div className="dz-empty"><h2>Order not found</h2></div>;
  return (
    <section className="dz-panel">
      <h2>Order {order.id}</h2>
      <p>{formatWhen(order.createdAt)} · {payLabel(order.payment.method)} {order.payment.last4 && `···· ${order.payment.last4}`} {order.payment.phone || ''}</p>
      <p>{order.address.name}, {order.address.line}, {order.address.area}, {order.address.city}</p>
      {order.items.map((item) => (
        <div key={item.id} className="dz-line" style={{ gridTemplateColumns: '72px 1fr auto' }}>
          <Img src={item.image} alt="" />
          <div>
            <Link to={`/p/${item.productId}`}>{item.title}</Link>
            <div>{item.variant} · × {item.qty} · {money(item.price)}</div>
            <div className="dz-steps">
              {['pending', 'to_ship', 'shipped', 'delivered'].map((step) => (
                <span key={step} className={step === item.status || (item.status === 'delivered' && true) ? '' : ''}>{statusLabel(step)}</span>
              ))}
            </div>
            <strong>{statusLabel(item.status)}</strong>
            {item.returnReason && <p>Reason: {item.returnReason}</p>}
          </div>
          <div>
            {(item.status === 'pending' || item.status === 'to_ship') && (
              <button type="button" className="dz-btn ghost" onClick={() => cancelItem(order.id, item.id)}>Cancel</button>
            )}
            {item.status === 'delivered' && (
              <button type="button" className="dz-btn ghost" onClick={() => setItemId(item.id)}>Return</button>
            )}
          </div>
        </div>
      ))}
      <div className="row"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
      <div className="row"><span>Shipping</span><span>{money(order.shipping)}</span></div>
      <div className="row"><span>Discount {order.voucherCode}</span><span>-{money(order.discount)}</span></div>
      <div className="row dz-total"><span>Total</span><span>{money(order.total)}</span></div>
      {itemId && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            requestReturn(order.id, itemId, reason);
            setItemId('');
            setReason('');
          }}
        >
          <label className="dz-field">Why are you returning this?<textarea className="dz-grow" value={reason} onChange={(event) => setReason(event.target.value)} /></label>
          <button className="dz-btn" type="submit">Request return</button>
        </form>
      )}
    </section>
  );
}

function Returns() {
  const data = useDaraz();
  const user = currentUser(data);
  const items = data.orders.filter((order) => order.userId === user.id).flatMap((order) => order.items.filter((item) => item.status === 'return_requested' || item.status === 'returned' || item.status === 'cancelled').map((item) => ({ ...item, orderId: order.id })));
  return (
    <section className="dz-panel">
      <h2>Returns and cancellations</h2>
      {items.length === 0 && <p>None yet.</p>}
      {items.map((item) => (
        <div key={item.id} className="dz-review"><strong>{item.title}</strong> · {statusLabel(item.status)} · {item.orderId}</div>
      ))}
    </section>
  );
}

function BuyerDetails() {
  const data = useDaraz();
  const user = currentUser(data);
  const navigate = useNavigate();
  const [phone, setPhone] = useState(user.phone || '');
  const [address, setAddress] = useState({ name: user.name, phone: user.phone || '', city: 'Karachi', area: '', line: '', label: 'Home', isDefault: true });
  return (
    <form
      className="dz-panel"
      onSubmit={(event) => {
        event.preventDefault();
        updateProfile({ name: user.name, phone, password: '' });
        saveAddress({ ...address, phone });
        navigate('/');
      }}
    >
      <h2>Phone and address</h2>
      <p>Both are required before you use the account. Buyers who already saved a phone and an address can skip this.</p>
      <label className="dz-field">Phone<input className="dz-grow" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
      <label className="dz-field">City
        <select value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })}>{cities.map((city) => <option key={city}>{city}</option>)}</select>
      </label>
      <label className="dz-field">Area<input className="dz-grow" required value={address.area} onChange={(event) => setAddress({ ...address, area: event.target.value })} /></label>
      <label className="dz-field">Street<input className="dz-grow" required value={address.line} onChange={(event) => setAddress({ ...address, line: event.target.value })} /></label>
      <button className="dz-btn" type="submit">Save</button>
    </form>
  );
}

function MyQuestions() {
  const data = useDaraz();
  const user = currentUser(data);
  const mine = data.questions.filter((question) => question.userId === user.id || question.userName === user.name);
  return (
    <section className="dz-panel">
      <h2>My questions</h2>
      {mine.length === 0 && <p>Questions you ask on a product page show up here.</p>}
      {mine.map((question) => {
        const product = findProduct(data, question.productId);
        return (
          <article key={question.id} className="dz-review">
            <Link to={`/p/${question.productId}`}><strong>{product?.title || 'Product'}</strong></Link>
            <p>{question.text}</p>
            <div className="who">{formatWhen(question.createdAt)}</div>
            <p>{question.answer ? `Seller: ${question.answer}` : 'Waiting for the seller.'}</p>
          </article>
        );
      })}
    </section>
  );
}

function MyReviews() {
  const data = useDaraz();
  const user = currentUser(data);
  const reviews = data.reviews.filter((review) => review.userId === user.id);
  return (
    <section className="dz-panel">
      <h2>My reviews</h2>
      {reviews.length === 0 && <p>Reviews you write after delivery show up here.</p>}
      {reviews.map((review) => {
        const product = findProduct(data, review.productId);
        return (
          <article key={review.id} className="dz-review">
            <div className="dz-inline">
              <Img src={product?.images?.[0]} alt="" />
              <div>
                <Link to={`/p/${review.productId}`}><strong>{product?.title || 'Product'}</strong></Link>
                <div><Stars value={review.rating} /></div>
                <div className="who">{formatWhen(review.createdAt)}</div>
              </div>
            </div>
            <p>{review.text}</p>
            {review.reply && <div className="dz-reply">Seller: {review.reply}</div>}
          </article>
        );
      })}
    </section>
  );
}

function Wishlist() {
  const data = useDaraz();
  const user = currentUser(data);
  const ids = data.wishlists[user.id] || [];
  const products = ids.map((id) => findProduct(data, id)).filter(Boolean);
  return (
    <section className="dz-panel">
      <h2>Wishlist</h2>
      <div className="dz-results">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </section>
  );
}

function AddressBook() {
  const data = useDaraz();
  const user = currentUser(data);
  const list = data.addresses[user.id] || [];
  const [draft, setDraft] = useState(blankAddress);
  return (
    <section className="dz-panel">
      <h2>Address book</h2>
      {list.map((address) => (
        <div key={address.id} className="dz-review">
          <strong>{address.label}</strong> {address.isDefault && '· default'}
          <p>{address.name}, {address.phone}<br />{address.line}, {address.area}, {address.city}</p>
          <button type="button" className="dz-btn ghost" onClick={() => deleteAddress(address.id)}>Delete</button>
        </div>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          saveAddress(draft);
          setDraft(blankAddress);
        }}
      >
        <AddressFields value={draft} onChange={setDraft} />
        <button className="dz-btn" type="submit">Save address</button>
      </form>
    </section>
  );
}

function VoucherBook() {
  const data = useDaraz();
  const user = currentUser(data);
  return (
    <section className="dz-panel">
      <h2>Vouchers</h2>
      {data.vouchers.filter((voucher) => voucher.active).map((voucher) => {
        const used = (data.voucherUses[voucher.code] || []).includes(user.id);
        const seller = voucher.sellerId ? sellerById(data, voucher.sellerId) : null;
        return (
          <article key={voucher.code} className="dz-review">
            <strong>{voucher.code}</strong> {used && '· used'}
            <p>
              {voucher.type === 'percent' && `${voucher.amount}% off`}
              {voucher.type === 'flat' && `${money(voucher.amount)} off`}
              {voucher.type === 'ship' && 'Shipping waiver'}
              {' · min '}{money(voucher.min)}
              {seller ? ` · ${seller.name} only` : ' · all stores'}
            </p>
          </article>
        );
      })}
    </section>
  );
}

function BuyerInbox() {
  const data = useDaraz();
  const user = currentUser(data);
  const [text, setText] = useState('');
  const [sellerId, setSellerId] = useState('');
  const mine = data.messages.filter((message) => message.userId === user.id);
  const threads = [...new Set(mine.map((message) => message.sellerId))];
  const active = sellerId || threads[0];
  return (
    <section className="dz-panel">
      <h2>Messages</h2>
      <div className="dz-inline">
        {threads.map((id) => {
          const seller = sellerById(data, id);
          return <button type="button" key={id} className={`dz-btn ${active === id ? '' : 'ghost'}`} onClick={() => setSellerId(id)}>{seller?.name}</button>;
        })}
      </div>
      <div className="log" style={{ minHeight: 160 }}>
        {mine.filter((message) => message.sellerId === active).map((message) => (
          <div key={message.id} className={`bubble ${message.from === 'buyer' ? 'mine' : ''}`} style={{ marginTop: 6 }}>{message.text}</div>
        ))}
      </div>
      {active && (
        <form
          className="dz-inline"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage({ sellerId: active, text });
            setText('');
          }}
        >
          <input className="dz-grow" value={text} onChange={(event) => setText(event.target.value)} />
          <button className="dz-btn" type="submit">Send</button>
        </form>
      )}
    </section>
  );
}

function Notes() {
  const data = useDaraz();
  const user = currentUser(data);
  useEffect(() => { markNotificationsRead(); }, []);
  const list = data.notifications[user.id] || [];
  return (
    <section className="dz-panel">
      <h2>Notifications</h2>
      {list.length === 0 && <p>No notifications.</p>}
      {list.map((item) => (
        <Link key={item.id} to={item.href} className="dz-review" style={{ display: 'block' }}>
          {item.text}<div className="who">{formatWhen(item.createdAt)}</div>
        </Link>
      ))}
    </section>
  );
}

export { AddressFields };
