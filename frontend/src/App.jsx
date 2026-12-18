import { useEffect, useMemo, useState } from 'react';
import { Leaf, Search, ShoppingBag, UserRound, Menu, X, Plus, Minus, ArrowRight, Sprout, ShieldCheck, Truck, Heart, LogOut, PackageCheck } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const money = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const categories = ['All', 'Herbal Supplements', 'Personal Care', 'Herbal Powders', 'Herbal Teas'];

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('ayurvedh_user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('ayurvedh_token') || '');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadProducts = async () => {
    try {
      const res = await fetch(`${API}/api/products`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch { setNotice('Could not connect to the store. Start the backend services and refresh.'); }
  };
  useEffect(() => { loadProducts(); }, []);
  const filtered = useMemo(() => products.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase())), [products, category, search]);
  const cartCount = cart.reduce((n, item) => n + item.quantity, 0);
  const total = cart.reduce((n, item) => n + item.price * item.quantity, 0);
  const add = p => setCart(old => old.some(x => x._id === p._id) ? old.map(x => x._id === p._id ? { ...x, quantity: Math.min(20, x.quantity + 1) } : x) : [...old, { ...p, quantity: 1 }]);
  const changeQty = (id, delta) => setCart(old => old.map(x => x._id === id ? { ...x, quantity: x.quantity + delta } : x).filter(x => x.quantity > 0));
  const logout = () => { localStorage.removeItem('ayurvedh_token'); localStorage.removeItem('ayurvedh_user'); setToken(''); setUser(null); setOrdersOpen(false); };

  async function submitAuth(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch(`${API}/api/users/${authMode === 'login' ? 'login' : 'register'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');
      localStorage.setItem('ayurvedh_token', data.token); localStorage.setItem('ayurvedh_user', JSON.stringify(data.user));
      setToken(data.token); setUser(data.user); setAuthOpen(false); setNotice(`Welcome, ${data.user.name}!`);
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  async function openOrders() {
    if (!token) { setAuthOpen(true); return; }
    try {
      const res = await fetch(`${API}/api/orders/my`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setOrders(data.orders || []); setOrdersOpen(true);
    } catch (err) { setNotice(err.message || 'Could not load orders.'); }
  }

  async function placeOrder(e) {
    e.preventDefault(); setBusy(true);
    try {
      const res = await fetch(`${API}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ items: cart.map(x => ({ productId: x._id, quantity: x.quantity })), shippingAddress: address }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Order failed');
      setCart([]); setCheckoutOpen(false); setAddress(''); setNotice(`Order placed successfully! Order ID: ${data.order._id.slice(-7).toUpperCase()}`);
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }

  return <div className="app">
    <div className="announcement">ROOTED IN TRADITION · MADE FOR YOUR EVERYDAY RITUALS</div>
    <header className="header">
      <button className="icon-btn mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menu">{mobileMenu ? <X/> : <Menu/>}</button>
      <a className="brand" href="#"><span className="brand-mark"><Leaf size={22}/></span><span>ayurvedh<small>THE ART OF EVERYDAY WELLNESS</small></span></a>
      <nav className={mobileMenu ? 'nav nav-open' : 'nav'}>
        <a href="#shop" onClick={() => setMobileMenu(false)}>Shop</a><a href="#story" onClick={() => setMobileMenu(false)}>Our philosophy</a><a href="#promise" onClick={() => setMobileMenu(false)}>Our promise</a>
      </nav>
      <div className="header-actions">
        <button className="icon-btn" onClick={() => { setAuthMode('login'); setAuthOpen(true); }} title={user ? user.name : 'Account'}><UserRound size={20}/></button>
        {user && <button className="icon-btn orders-btn" onClick={openOrders} title="My orders"><PackageCheck size={20}/></button>}
        {user && <button className="icon-btn" onClick={logout} title="Logout"><LogOut size={19}/></button>}
        <button className="bag-btn" onClick={() => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })}><ShoppingBag size={19}/><span>Bag ({cartCount})</span></button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><Sprout size={15}/> NATURE, IN ITS WISEST FORM</span><h1>Come back to<br/><em>your nature.</em></h1><p>Thoughtfully chosen Ayurvedic essentials to bring a little more balance to your everyday.</p><a className="primary-btn" href="#shop">Explore the collection <ArrowRight size={17}/></a><div className="hero-note"><span>✳</span> Small rituals. A more mindful you.</div></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?w=1400" alt="Natural botanical skincare ingredients"/><div className="image-stamp">NATURE<br/>KNOWS BEST</div></div>
      </section>

      <section className="values-strip" id="promise"><div><Leaf/><span>Inspired by Ayurveda</span></div><div><ShieldCheck/><span>Thoughtful ingredients</span></div><div><Heart/><span>Made for daily rituals</span></div><div><Truck/><span>Careful delivery</span></div></section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><span className="eyebrow">THE GOODNESS OF NATURE</span><h2>Find your daily <em>essential.</em></h2></div><p>Explore simple, considered products for your everyday care.</p></div>
        <div className="shop-tools"><div className="category-tabs">{categories.map(c => <button key={c} className={category === c ? 'tab active' : 'tab'} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input placeholder="Search products" value={search} onChange={e => setSearch(e.target.value)}/></label></div>
        <div className="product-grid">{filtered.map(p => <article className="product-card" key={p._id}><div className="product-image"><img src={p.image || 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900'} alt={p.name}/>{p.featured && <span className="product-tag">CUSTOMER FAVOURITE</span>}<button className="quick-add" onClick={() => add(p)}><Plus size={17}/> Add to bag</button></div><div className="product-meta"><span>{p.category}</span><span>{money(p.price)}</span></div><h3>{p.name}</h3><p>{p.description}</p></article>)}</div>
        {!filtered.length && <div className="empty">No products found. Try another search or category.</div>}
      </section>

      <section className="story" id="story"><div className="story-image"><img src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1200" alt="Botanical ingredients and natural wellness"/></div><div className="story-copy"><span className="eyebrow">A ROOTED APPROACH</span><h2>Ancient wisdom.<br/><em>Everyday living.</em></h2><p>Ayurveda reminds us that wellbeing is not a destination, but a collection of small, thoughtful choices. We bring that spirit into a considered range of everyday essentials.</p><a href="#shop" className="text-link">Discover the collection <ArrowRight size={16}/></a></div></section>

      <section className="cart-section" id="cart"><div className="cart-title"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your shopping <em>bag.</em></h2></div><span>{cartCount} items</span></div>
        {cart.length ? <div className="cart-layout"><div className="cart-items">{cart.map(x => <div className="cart-item" key={x._id}><img src={x.image} alt={x.name}/><div className="cart-info"><b>{x.name}</b><span>{money(x.price)}</span><div className="qty"><button onClick={() => changeQty(x._id, -1)}><Minus size={14}/></button><span>{x.quantity}</span><button onClick={() => changeQty(x._id, 1)}><Plus size={14}/></button></div></div><strong>{money(x.price * x.quantity)}</strong></div>)}</div><div className="cart-summary"><span>Subtotal</span><strong>{money(total)}</strong><small>Shipping calculated at checkout.</small><button className="primary-btn full" onClick={() => token ? setCheckoutOpen(true) : (setAuthMode('login'), setAuthOpen(true))}>Continue to checkout <ArrowRight size={17}/></button></div></div> : <div className="empty-cart"><ShoppingBag size={28}/><p>Your bag is waiting for something lovely.</p><a href="#shop" className="text-link">Explore products <ArrowRight size={16}/></a></div>}
      </section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Leaf size={22}/></span><span>ayurvedh<small>THE ART OF EVERYDAY WELLNESS</small></span></a><p>Rooted in tradition. Made for today.</p><small>© 2025 Ayurvedh. Product information is for general wellness and is not medical advice.</small></footer>

    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
    {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><div className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setAuthOpen(false)}><X/></button><span className="eyebrow">{authMode === 'login' ? 'WELCOME BACK' : 'JOIN OUR COMMUNITY'}</span><h2>{authMode === 'login' ? 'Good to see you.' : 'Create your account.'}</h2><form onSubmit={submitAuth}>{authMode === 'register' && <input name="name" placeholder="Full name" required/>}<input name="email" type="email" placeholder="Email address" required/><input name="password" type="password" placeholder="Password (min. 8 characters)" minLength="8" required/><button className="primary-btn full" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button></form><p className="switch-auth">{authMode === 'login' ? 'New here?' : 'Already have an account?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></p></div></div>}

    {checkoutOpen && <div className="modal-backdrop" onClick={() => setCheckoutOpen(false)}><div className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setCheckoutOpen(false)}><X/></button><span className="eyebrow">ALMOST YOURS</span><h2>Delivery details.</h2><form onSubmit={placeOrder}><textarea placeholder="Full shipping address" value={address} onChange={e => setAddress(e.target.value)} required rows="4"/><div className="checkout-total"><span>Order total</span><b>{money(total)}</b></div><button className="primary-btn full" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button><small className="disclaimer">Demo checkout: no payment is collected.</small></form></div></div>}

    {ordersOpen && <div className="modal-backdrop" onClick={() => setOrdersOpen(false)}><div className="modal orders-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setOrdersOpen(false)}><X/></button><span className="eyebrow">YOUR PURCHASES</span><h2>Order history.</h2>{orders.length ? orders.map(o => <div className="order-row" key={o._id}><div><b>Order #{o._id.slice(-7).toUpperCase()}</b><small>{new Date(o.createdAt).toLocaleDateString('en-IN')} · {o.status}</small></div><strong>{money(o.total)}</strong></div>) : <p className="empty">You haven't placed an order yet.</p>}</div></div>}
  </div>;
}
