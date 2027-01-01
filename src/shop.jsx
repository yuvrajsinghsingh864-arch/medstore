import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Pill,
  HeartPulse,
  Upload,
  RefreshCw,
  Activity,
  Phone,
  ShieldCheck,
  ShoppingCart
} from 'lucide-react';

import { useStore, SearchBar } from './main';

function ProductCard({ product }) {
  const { add } = useStore();
  const inStock = Number(product.stock_quantity) > 0;
  const [message, setMessage] = useState('');

  const handleAdd = () => {
    if (!inStock) return;

    add(product.id);
    setMessage('Added to cart');

    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="card lift flex flex-col gap-2">

      <Link to={'/medicine/' + product.id}>
        <div className="h-32 rounded-xl bg-teal-50 grid place-items-center text-[#0F766E] overflow-hidden">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <Pill size={45} />
          )}
        </div>

        <h3 className="font-semibold mt-2">{product.name}</h3>
        <p className="text-sm text-slate-600">
          {product.brand || 'Brand not specified'}
        </p>
      </Link>

      {product.requires_prescription && (
        <span className="text-xs text-orange-700 bg-orange-100 rounded-lg px-2 py-1 w-fit">
          Prescription Required
        </span>
      )}

      <p>
        <b className="text-slate-900">₹{product.price}</b>

        {Number(product.mrp) > Number(product.price) && (
          <s className="text-slate-500 ml-2">₹{product.mrp}</s>
        )}
      </p>

      <p className={inStock ? 'text-green-700 text-sm' : 'text-red-600 text-sm'}>
        {inStock ? `In stock (${product.stock_quantity})` : 'Out of stock'}
      </p>

      <Link
        to={'/medicine/' + product.id}
        className="btn text-center"
      >
        View Details
      </Link>

      <button
        className="btn w-full"
        onClick={handleAdd}
        disabled={!inStock}
      >
        <span className="flex items-center justify-center gap-2">
          <ShoppingCart size={18} />
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </span>
      </button>

      {message && (
        <p className="text-green-700 text-sm text-center">
          {message}
        </p>
      )}

    </div>
  );
}

function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function Home() {
  const { products, productsLoading, productsError } = useStore();

  return (
    <div className="space-y-10">

      <section className="grid md:grid-cols-2 gap-6 items-center rounded-3xl bg-gradient-to-br from-teal-50 to-cyan-100 p-6">

        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl">
            Your Health, Our Priority
          </h1>

          <p className="text-slate-600">
            Order genuine healthcare products from Sehat Pharmacy.
          </p>

          <SearchBar />

          <div className="flex flex-wrap gap-3">
            <Link className="btn" to="/medicines">
              Shop Products
            </Link>

            <Link
              className="btn !bg-[#F97316] !text-slate-900"
              to="/upload"
            >
              Upload Prescription
            </Link>
          </div>
        </div>

        <div className="h-64 rounded-3xl bg-white/70 grid place-items-center text-[#0F766E]">
          <HeartPulse size={120} />
        </div>

      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">

        {[
          ['Upload Prescription', '/upload', Upload],
          ['Repeat Order', '/account', RefreshCw],
          ['Health Products', '/medicines', Activity],
          ['Contact Pharmacy', '/upload#call', Phone]
        ].map(([title, link, Icon]) => (
          <Link key={title} to={link} className="card font-semibold">
            <Icon className="text-[#0F766E] mb-2" />
            {title}
          </Link>
        ))}

      </section>

      <section>
        <h2 className="text-2xl mb-4">Our Products</h2>

        {productsLoading ? (
          <p className="card">Loading products...</p>
        ) : productsError ? (
          <p className="card text-red-600">{productsError}</p>
        ) : products.length ? (
          <ProductGrid products={products.slice(0, 8)} />
        ) : (
          <p className="card">
            No products available currently. Please check back soon.
          </p>
        )}

      </section>

      <section className="card grid grid-cols-2 md:grid-cols-4 gap-3 font-semibold">

        {[
          'Genuine Products',
          'Pharmacist Verified',
          'Secure Shopping',
          'Healthcare Support'
        ].map(item => (
          <span key={item} className="flex gap-2">
            <ShieldCheck className="text-[#14B8A6]" />
            {item}
          </span>
        ))}

      </section>

    </div>
  );
}

export function Catalog() {
  const { products, productsLoading, productsError } = useStore();

  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState('newest');

  const query = (searchParams.get('q') || '').toLowerCase().trim();

  let filteredProducts = products.filter(product => {
    const searchable = [
      product.name,
      product.brand,
      product.description,
      product.sku,
      product.salt,
      product.strength
    ].join(' ').toLowerCase();

    return searchable.includes(query);
  });

  if (sort === 'low') {
    filteredProducts.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sort === 'high') {
    filteredProducts.sort((a, b) => Number(b.price) - Number(a.price));
  } else {
    filteredProducts.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  return (
    <div className="space-y-4">

      <div className="flex justify-between items-center gap-3">
        <h1 className="text-3xl">Shop Products</h1>

        <select
          className="inp !w-auto"
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      {productsLoading ? (
        <p className="card">Loading products...</p>
      ) : productsError ? (
        <p className="card text-red-600">{productsError}</p>
      ) : filteredProducts.length ? (
        <>
          <p>{filteredProducts.length} products found</p>
          <ProductGrid products={filteredProducts} />
        </>
      ) : (
        <p className="card">
          No products found.
        </p>
      )}

    </div>
  );
}

export function Detail() {
  const { id } = useParams();

  const { products, productsLoading, add } = useStore();

  const product = products.find(item => item.id === id);

  if (productsLoading) {
    return <p className="card">Loading product details...</p>;
  }

  if (!product) {
    return <p className="card">Product not found.</p>;
  }

  const inStock = Number(product.stock_quantity) > 0;

  return (
    <div className="grid md:grid-cols-2 gap-6">

      <div className="card grid place-items-center min-h-72 bg-teal-50 text-[#0F766E]">

        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="max-h-64 object-contain"
          />
        ) : (
          <Pill size={120} />
        )}

      </div>

      <div className="space-y-4">

        <h1 className="text-3xl">{product.name}</h1>

        <p className="text-slate-600">
          Brand: {product.brand || 'Not specified'}
        </p>

        <p className="text-2xl font-bold">
          ₹{product.price}

          {Number(product.mrp) > Number(product.price) && (
            <s className="text-base font-normal ml-3 text-slate-500">
              ₹{product.mrp}
            </s>
          )}
        </p>

        <p className={inStock ? 'text-green-700' : 'text-red-600'}>
          {inStock ? 'In Stock' : 'Out of Stock'}
        </p>

        {product.requires_prescription && (
          <div className="card bg-orange-50 text-orange-900">
            Prescription required. A valid prescription must be
            verified by a pharmacist before dispensing.
            <Link to="/upload" className="underline block mt-2">
              Upload Prescription
            </Link>
          </div>
        )}

        <div className="card">
          <h2 className="text-xl font-semibold mb-2">
            Product Description
          </h2>

          <p>
            {product.description || 'No description available.'}
          </p>
        </div>

        {product.salt && (
          <p><b>Salt:</b> {product.salt}</p>
        )}

        {product.strength && (
          <p><b>Strength:</b> {product.strength}</p>
        )}

        {product.pack && (
          <p><b>Pack:</b> {product.pack}</p>
        )}

        <button
          className="btn w-full"
          disabled={!inStock}
          onClick={() => add(product.id)}
        >
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>

        <Link to="/medicines" className="btn inline-block">
          Back to Products
        </Link>

      </div>

    </div>
  );
}