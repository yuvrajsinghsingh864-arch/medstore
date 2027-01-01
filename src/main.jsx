import './lib/testConnection.js';
import { getProducts } from './lib/products';
import { supabase } from './lib/supabase';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';

import { createRoot } from 'react-dom/client';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate
} from 'react-router-dom';

import {
  ShoppingCart,
  Upload,
  User,
  MapPin,
  Search,
  X,
  Pill,
  LogOut
} from 'lucide-react';

import { Home, Catalog, Detail } from './shop';

import {
  Checkout,
  Rx,
  Account,
  Admin,
  Policy,
  Items
} from './flow';

import './index.css';

const C = createContext();

export const useStore = () => useContext(C);


// SEARCH BAR

export function SearchBar() {
  const go = useNavigate();
  const [q, set] = useState('');

  return (
    <form
      className="flex gap-2 w-full"
      onSubmit={e => {
        e.preventDefault();
        go('/medicines?q=' + encodeURIComponent(q));
      }}
    >
      <input
        aria-label="Search medicines"
        className="inp"
        value={q}
        onChange={e => set(e.target.value)}
        placeholder="Search name, salt or symptom"
      />

      <button className="btn" aria-label="Search">
        <Search size={18} />
      </button>
    </form>
  );
}


// AUTHENTICATION MODAL

function AuthModal({ close, onSuccess }) {

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async e => {

    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {

      if (mode === 'login') {

        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });

        if (error) throw error;

        if (!data.user) {
          throw new Error('User login failed.');
        }

        await onSuccess(data.user);

        close();

      } else {

        const { data, error } =
          await supabase.auth.signUp({
            email: email.trim(),
            password
          });

        if (error) throw error;

        if (data.session && data.user) {

          const { error: profileError } = await supabase
            .from('profiles')
            .upsert(
              {
                id: data.user.id,
                role: 'customer'
              },
              {
                onConflict: 'id',
                ignoreDuplicates: true
              }
            );

          if (profileError) {
            throw profileError;
          }

          await onSuccess(data.user);

          close();

        } else {

          setMessage(
            'Registration successful! Please verify your email before logging in.'
          );

        }

      }

    } catch (err) {

      console.error('Authentication Error:', err);

      setError(err.message || 'Authentication failed.');

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="fixed inset-0 z-50 bg-slate-900/50 grid place-items-center p-4">

      <form
        onSubmit={handleSubmit}
        className="card w-full max-w-sm space-y-4 bg-white"
      >

        <div className="flex justify-between items-center">

          <h2 className="text-2xl font-bold">
            {mode === 'login'
              ? 'Welcome Back'
              : 'Create Account'}
          </h2>

          <button
            type="button"
            onClick={close}
            aria-label="Close"
          >
            <X />
          </button>

        </div>

        <p className="text-sm text-slate-600">

          {mode === 'login'
            ? 'Login to your Sehat Pharmacy account.'
            : 'Register your new customer account.'}

        </p>

        <input
          required
          type="email"
          className="inp"
          placeholder="Email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <input
          required
          type="password"
          minLength={6}
          className="inp"
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-red-600 text-sm" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="text-green-700 text-sm" role="status">
            {message}
          </p>
        )}

        <button
          disabled={loading}
          className="btn w-full"
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Login'
              : 'Create Account'}
        </button>

        <button
          type="button"
          className="underline text-sm w-full"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setError('');
            setMessage('');
          }}
        >
          {mode === 'login'
            ? "Don't have an account? Sign up"
            : 'Already registered? Login'}
        </button>

      </form>

    </div>

  );

}


// ADMIN PROTECTED ROUTE

function AdminRoute() {

  const { authLoading, user, profile } = useStore();

  if (authLoading) {
    return (
      <p className="p-6">
        Checking admin permissions...
      </p>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!profile) {
    return (
      <div className="card text-center">
        <h2 className="text-xl font-bold">
          Profile Not Found
        </h2>
        <p>
          Your account profile could not be loaded.
          Please refresh and login again.
        </p>
      </div>
    );
  }

  if (profile.role !== 'admin') {
    return (
      <div className="card text-center">
        <h2 className="text-xl font-bold">
          Access Denied
        </h2>
        <p>
          This account does not have administrator permission.
        </p>
      </div>
    );
  }

  return <Admin />;

}


// MAIN APP

function App() {

  // PRODUCTS

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(null);

  // CART

  const [cart, setCart] = useState({});
  const [open, setOpen] = useState(false);

  // OTHER STATES

  const [file, setFile] = useState(null);
  const [pin, setPin] = useState('');
  const [login, setLogin] = useState(false);
  const [history, setHistory] = useState([]);

  // AUTH STATES

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);


  // FETCH USER PROFILE

  const loadProfile = useCallback(async authUser => {

    if (!authUser) {
      setProfile(null);
      return null;
    }

    console.log('Logged in email:', authUser.email);
    console.log('Logged in user ID:', authUser.id);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {

      console.error('Profile loading error:', error);

      setProfile(null);

      return null;

    }

    console.log('Fetched profile:', data);

    setProfile(data);

    return data;

  }, []);


  // INITIAL AUTH + AUTH LISTENER

  useEffect(() => {

    let mounted = true;

    async function initializeAuth() {

      try {

        const {
          data: { session },
          error
        } = await supabase.auth.getSession();

        if (error) throw error;

        if (!mounted) return;

        const currentUser = session?.user || null;

        setUser(currentUser);

        if (currentUser) {
          await loadProfile(currentUser);
        } else {
          setProfile(null);
        }

      } catch (error) {

        console.error('Initial authentication error:', error);

        if (mounted) {
          setUser(null);
          setProfile(null);
        }

      } finally {

        if (mounted) {
          setAuthLoading(false);
        }

      }

    }

    initializeAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (event, session) => {

        const currentUser = session?.user || null;

        if (!mounted) return;

        setUser(currentUser);

        if (!currentUser) {

          setProfile(null);
          setAuthLoading(false);

          return;

        }

        setAuthLoading(true);

        setTimeout(async () => {

          if (!mounted) return;

          await loadProfile(currentUser);

          if (mounted) {
            setAuthLoading(false);
          }

        }, 0);

      }
    );

    return () => {

      mounted = false;

      subscription.unsubscribe();

    };

  }, [loadProfile]);


  // LOGIN SUCCESS

  const handleLoginSuccess = async currentUser => {

    setAuthLoading(true);

    setUser(currentUser);

    const loadedProfile = await loadProfile(currentUser);

    setAuthLoading(false);

    console.log('Final logged-in profile:', loadedProfile);

  };


  // LOGOUT

  const logout = async () => {

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    setProfile(null);
    setCart({});
    setOpen(false);

  };


  // FETCH PRODUCTS

  useEffect(() => {

    async function loadProducts() {

      try {

        setProductsLoading(true);

        const data = await getProducts();

        setProducts(data);

        setProductsError(null);

      } catch (error) {

        console.error(error);

        setProductsError(error.message);

      } finally {

        setProductsLoading(false);

      }

    }

    loadProducts();

  }, []);


  // CART QUANTITY

  const qty = (id, n) => {

    const product = products.find(p => p.id === id);

    if (!product) return;

    setCart(current => {

      const updated = { ...current };

      if (n < 1) {

        delete updated[id];

      } else {

        const availableStock = Number(product.stock_quantity || 0);

        const allowedQuantity = Math.min(
          10,
          availableStock,
          n
        );

        if (allowedQuantity > 0) {
          updated[id] = allowedQuantity;
        } else {
          delete updated[id];
        }

      }

      return updated;

    });

  };


  // CART ITEMS

  const items = Object.entries(cart)
    .map(([id, n]) => {

      const product = products.find(p => p.id === id);

      if (!product) return null;

      return { ...product, n };

    })
    .filter(Boolean);


  const count = items.reduce(
    (total, item) => total + item.n,
    0
  );


  // ADD TO CART

  const add = (id, n = 1) => {

    const product = products.find(p => p.id === id);

    if (!product) return;

    if (Number(product.stock_quantity || 0) <= 0) {
      alert('Product out of stock.');
      return;
    }

    const newQuantity = (cart[id] || 0) + n;

    if (newQuantity > product.stock_quantity) {
      alert('Requested quantity is not available.');
      return;
    }

    qty(id, newQuantity);

    setOpen(true);

  };


  return (

    <C.Provider
      value={{

        items,
        qty,
        add,
        setCart,

        file,
        setFile,

        pin,
        setPin,

        history,
        setHistory,

        user,
        profile,
        authLoading,

        products,
        productsLoading,
        productsError,

        openLogin: () => setLogin(true),

        logout

      }}
    >

      {/* HEADER */}

      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b">

        <div className="max-w-6xl mx-auto p-3 flex flex-wrap items-center gap-3">

          <Link
            to="/"
            className="flex items-center gap-1 text-xl font-extrabold text-[#0F766E]"
          >
            <Pill />
            Sehat
          </Link>

          <div className="order-last w-full lg:order-none lg:flex-1 lg:w-auto">
            <SearchBar />
          </div>

          <label className="flex items-center gap-1 ml-auto">

            <MapPin size={16} />

            <input
              className="inp !w-28"
              inputMode="numeric"
              maxLength={6}
              placeholder="Pincode"
              value={pin}
              onChange={e =>
                setPin(e.target.value.replace(/\D/g, ''))
              }
            />

          </label>

          <Link
            to="/upload"
            className="btn !bg-[#F97316] !text-slate-900"
          >
            <Upload size={16} />
            Upload Rx
          </Link>

          {user ? (

            <button
              className="btn alt"
              onClick={logout}
              title="Logout"
            >
              <LogOut size={16} />
              Logout
            </button>

          ) : (

            <button
              className="btn alt"
              onClick={() => setLogin(true)}
              aria-label="Login"
            >
              <User size={16} />
              Login
            </button>

          )}

          <button
            className="btn relative"
            onClick={() => setOpen(true)}
            aria-label="Cart"
          >
            <ShoppingCart size={18} />

            {count > 0 && (
              <b className="absolute -top-2 -right-2 bg-[#F97316] rounded-full px-2 text-xs">
                {count}
              </b>
            )}

          </button>

        </div>

        <nav className="max-w-6xl mx-auto px-3 pb-2 flex gap-4 text-sm font-semibold">

          <Link to="/medicines">Medicines</Link>

          <Link to="/account">Orders and refills</Link>

          {profile?.role === 'admin' && (
            <Link to="/admin">Admin</Link>
          )}

        </nav>

      </header>


      {/* PAGES */}

      <main className="max-w-6xl mx-auto p-4 min-h-screen">

        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/medicines" element={<Catalog />} />

          <Route path="/medicine/:id" element={<Detail />} />

          <Route path="/upload" element={<Rx />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/account" element={<Account />} />

          <Route
            path="/admin"
            element={<AdminRoute />}
          />

          <Route path="/policy/:page" element={<Policy />} />

          <Route path="*" element={<Home />} />

        </Routes>

      </main>


      {/* CART */}

      {open && (

        <div
          className="fixed inset-0 z-30 bg-slate-900/40"
          onClick={() => setOpen(false)}
        >

          <aside
            className="ml-auto h-full w-full max-w-sm bg-white p-4 overflow-auto"
            onClick={e => e.stopPropagation()}
          >

            <div className="flex justify-between">

              <h2>Your cart</h2>

              <button onClick={() => setOpen(false)}>
                <X />
              </button>

            </div>

            <Items />

            {count > 0 && (

              <Link
                to="/checkout"
                onClick={() => setOpen(false)}
                className="btn w-full mt-4"
              >
                Go to checkout
              </Link>

            )}

          </aside>

        </div>

      )}


      {/* AUTH MODAL */}

      {login && (

        <AuthModal
          close={() => setLogin(false)}
          onSuccess={handleLoginSuccess}
        />

      )}


      {/* FOOTER */}

      <footer className="bg-[#0F172A] text-slate-300 p-6 text-sm">

        <div className="max-w-6xl mx-auto grid gap-4 md:grid-cols-3">

          <p>
            Drug License No: DL-XX-000000 (placeholder)
            <br />
            Pharmacist: [Name], Reg. No. XXXXX
            <br />
            [Store address]
          </p>

          <p>
            Open daily, 8 am to 10 pm
            <br />
            Store emergency contact: [number]
            <br />
            Medical emergency: call 112
          </p>

          <p>

            {['About', 'Returns', 'Privacy', 'Terms'].map(p => (

              <Link
                className="block underline"
                key={p}
                to={'/policy/' + p}
              >
                {p}
              </Link>

            ))}

            <b>Consult a doctor before self-medication.</b>

          </p>

        </div>

      </footer>

    </C.Provider>

  );

}


createRoot(document.getElementById('root')).render(

  <BrowserRouter>
    <App />
  </BrowserRouter>

);