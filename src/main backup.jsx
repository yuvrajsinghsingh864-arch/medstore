import './lib/testConnection.js';
import { getProducts } from './lib/products.js';

import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import { createRoot } from 'react-dom/client';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate
} from 'react-router-dom';

import {
  ShoppingCart,
  Upload,
  User,
  MapPin,
  Search,
  X,
  Pill
} from 'lucide-react';

import { Home, Catalog, Detail } from './shop.jsx';

import {
  Checkout,
  Rx,
  Account,
  Admin,
  Policy,
  Items
} from './flow.jsx';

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


// MAIN APP
function App() {

  // DATABASE PRODUCTS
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

  const [otp, setOtp] = useState(false);

  const [user, setUser] = useState(false);

  const [history, setHistory] = useState([]);


  // FETCH PRODUCTS FROM SUPABASE
  useEffect(() => {

    async function loadProducts() {

      try {

        setProductsLoading(true);

        const data = await getProducts();

        setProducts(data);

        setProductsError(null);

      } catch (error) {

        console.error('Products loading failed:', error);

        setProductsError(error.message);

      } finally {

        setProductsLoading(false);

      }

    }

    loadProducts();

  }, []);


  // UPDATE CART QUANTITY USING UUID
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

      return {
        ...product,
        n
      };

    })
    .filter(Boolean);


  // TOTAL CART COUNT
  const count = items.reduce(
    (total, item) => total + item.n,
    0
  );


  // ADD TO CART
  const add = (id, n = 1) => {

    const product = products.find(p => p.id === id);

    if (!product) {

      alert('Product not found.');

      return;

    }

    if (Number(product.stock_quantity || 0) <= 0) {

      alert('This product is currently out of stock.');

      return;

    }

    const currentQuantity = cart[id] || 0;

    const newQuantity = currentQuantity + n;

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

        products,

        productsLoading,

        productsError,

        openLogin: () => setLogin(true)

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


          <button
            className="btn alt"
            onClick={() => setLogin(true)}
            aria-label="Account"
          >
            <User size={16} />
          </button>


          <button
            className="btn relative"
            onClick={() => setOpen(true)}
            aria-label="Cart"
          >
            <ShoppingCart size={18} />

            {count > 0 && (

              <b className="absolute -top-2 -right-2 bg-[#F97316] text-slate-900 rounded-full px-2 text-xs">

                {count}

              </b>

            )}

          </button>

        </div>


        <nav className="max-w-6xl mx-auto px-3 pb-2 flex gap-4 text-sm font-semibold">

          <Link to="/medicines">Medicines</Link>

          <Link to="/account">Orders and refills</Link>

          <Link to="/admin">Admin</Link>

        </nav>

      </header>


      {/* MAIN PAGES */}

      <main className="max-w-6xl mx-auto p-4 min-h-screen">

        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/medicines" element={<Catalog />} />

          <Route path="/medicine/:id" element={<Detail />} />

          <Route path="/upload" element={<Rx />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/account" element={<Account />} />

          <Route path="/admin" element={<Admin />} />

          <Route path="/policy/:page" element={<Policy />} />

          <Route path="*" element={<Home />} />

        </Routes>

      </main>


      {/* SHOPPING CART */}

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

              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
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


      {/* LOGIN POPUP */}

      {login && (

        <div className="fixed inset-0 z-40 bg-slate-900/40 grid place-items-center p-4">

          <form
            className="card w-full max-w-xs space-y-3"
            onSubmit={e => {

              e.preventDefault();

              if (!otp) return setOtp(true);

              setUser(true);

              setLogin(false);

            }}
          >

            <h2>
              {user ? 'You are logged in' : 'Log in with mobile'}
            </h2>


            {!user && (

              <>

                <input
                  required
                  pattern="[6-9][0-9]{9}"
                  className="inp"
                  placeholder="10-digit mobile number"
                />


                {otp && (

                  <input
                    required
                    pattern="1234"
                    className="inp"
                    placeholder="Demo OTP: 1234"
                  />

                )}


                <button className="btn w-full">

                  {otp ? 'Verify OTP' : 'Send OTP'}

                </button>

              </>

            )}


            <button
              type="button"
              className="btn alt w-full"
              onClick={() => {
                setLogin(false);
                setOtp(false);
              }}
            >
              Close
            </button>

          </form>

        </div>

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