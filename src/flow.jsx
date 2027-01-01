import { supabase } from './lib/supabase';

import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from './main';


// ===================================
// CART ITEMS
// ===================================

export function Items() {

  const { items, qty } = useStore();

  if (!items.length) {
    return (
      <p className="py-4">
        Your cart is empty.
        <Link className="underline ml-1" to="/medicines">
          Browse products
        </Link>
      </p>
    );
  }

  return (
    <div>

      {items.map(i => (

        <div
          key={i.id}
          className="flex items-center gap-2 py-3 border-b"
        >

          <div className="flex-1">

            <b>{i.name}</b>

            <p>₹{Number(i.price) * i.n}</p>

            {i.requires_prescription && (
              <p className="text-orange-700 text-xs">
                Prescription required
              </p>
            )}

          </div>

          <button
            className="btn alt"
            onClick={() => qty(i.id, i.n - 1)}
          >
            −
          </button>

          {i.n}

          <button
            className="btn alt"
            onClick={() => qty(i.id, i.n + 1)}
          >
            +
          </button>

          <button
            className="underline text-red-600"
            onClick={() => qty(i.id, 0)}
          >
            Remove
          </button>

        </div>

      ))}

      {items.some(i => i.requires_prescription) && (

        <Link
          to="/upload"
          className="block mt-3 p-3 rounded-xl bg-orange-100 text-orange-900"
        >
          Some products require a prescription. Upload it here.
        </Link>

      )}

    </div>
  );
}


// ===================================
// PRESCRIPTION UPLOAD
// ===================================

function Drop() {

  const { file, setFile, setHistory } = useStore();

  const [err, setErr] = useState('');

  const take = f => {

    if (!f) return;

    if (
      !['image/jpeg', 'image/png', 'application/pdf'].includes(f.type) ||
      f.size > 5e6
    ) {
      setErr('Choose a JPG, PNG or PDF under 5 MB.');
      return;
    }

    setErr('');

    if (file?.url) {
      URL.revokeObjectURL(file.url);
    }

    const previewUrl = URL.createObjectURL(f);

    setFile({
      name: f.name,
      type: f.type,
      url: previewUrl
    });

    setHistory(h => [...h, f.name]);

  };

  return (

    <div className="card space-y-3">

      <label
        className="block border-2 border-dashed border-teal-600 rounded-xl p-8 text-center cursor-pointer"
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          take(e.dataTransfer.files[0]);
        }}
      >

        {file ? 'Replace prescription' : 'Drop your prescription here, or tap to choose'}

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          className="sr-only"
          onChange={e => {
            take(e.target.files[0]);
            e.target.value = '';
          }}
        />

      </label>

      <p role="alert" className="text-red-700">
        {err}
      </p>

      {file && (

        <>

          {file.type === 'application/pdf' ? (

            <iframe
              title="Prescription"
              src={file.url}
              className="w-full h-64"
            />

          ) : (

            <img
              alt="Prescription preview"
              src={file.url}
              className="max-h-64 mx-auto"
            />

          )}

          <p>{file.name}</p>

          <button
            className="btn alt"
            onClick={() => {
              URL.revokeObjectURL(file.url);
              setFile(null);
            }}
          >
            Remove
          </button>

        </>

      )}

    </div>

  );

}


// ===================================
// PRESCRIPTION PAGE
// ===================================

export function Rx() {

  const [sent, set] = useState(false);

  return (

    <div className="max-w-xl mx-auto space-y-4">

      <h1 className="text-3xl">
        Upload prescription
      </h1>

      <ol className="grid grid-cols-3 gap-2 text-center">

        {[
          '1. Upload',
          '2. Pharmacist verifies',
          '3. Delivered'
        ].map(s => (

          <li className="card" key={s}>
            {s}
          </li>

        ))}

      </ol>

      <Drop />

      <form
        className="card space-y-2"
        onSubmit={e => {
          e.preventDefault();
          set(true);
        }}
      >

        <h2>Need help reading it?</h2>

        <input
          required
          className="inp"
          placeholder="Your name"
        />

        <input
          required
          pattern="[6-9][0-9]{9}"
          className="inp"
          placeholder="10-digit mobile"
        />

        <select className="inp">
          <option>Call me back</option>
          <option>WhatsApp me</option>
        </select>

        <button className="btn">
          Request help
        </button>

        {sent && (
          <p role="status">
            Request noted (demo only).
          </p>
        )}

      </form>

    </div>

  );

}


// ===================================
// CHECKOUT
// ===================================

export function Checkout() {

  const {
    items,
    setCart,
    file,
    pin,
    setPin
  } = useStore();

  const [code, setCode] = useState('');

  const [fast, setFast] = useState(false);

  const [pay, setPay] = useState('UPI');

  const [addr, setAddr] = useState('Home: 12 Sample Street');

  const [done, setDone] = useState(false);

  if (done) {

    return (

      <div className="card text-center">

        <h1 className="text-3xl">
          Demo Order Completed
        </h1>

        <p>
          No real order or payment was processed.
        </p>

        <Link
          className="btn mt-3"
          to="/account"
        >
          Track order
        </Link>

      </div>

    );

  }

  if (!items.length) {
    return <Items />;
  }

  const sum = key => items.reduce(
    (a, i) => a + Number(i[key] || 0) * i.n,
    0
  );

  const mrp = items.reduce(
    (a, i) => a + Number(i.mrp ?? i.price) * i.n,
    0
  );

  const sub = sum('price');

  const coupon = code.toUpperCase() === 'SAVE10'
    ? Math.round(sub * 0.1)
    : 0;

  const fee = fast ? 79 : sub >= 499 ? 0 : 40;

  const total = sub - coupon + fee;

  const ok = /^[1-9]\d{5}$/.test(pin);

  const need = items.some(
    i => i.requires_prescription
  ) && !file;

  return (

    <form
      className="grid md:grid-cols-2 gap-4"
      onSubmit={e => {
        e.preventDefault();
        setCart({});
        setDone(true);
      }}
    >

      <div className="card">

        <h2>Items</h2>

        <Items />

        {items.some(i => i.requires_prescription) && file && (

          <p className="mt-3">
            Prescription attached: {file.name}
          </p>

        )}

      </div>


      <div className="card space-y-3">

        <h2>Delivery</h2>

        <input
          required
          className="inp"
          placeholder="Pincode"
          maxLength={6}
          value={pin}
          onChange={e => setPin(e.target.value)}
        />

        <p>
          {pin && (
            ok
              ? 'Valid pincode format.'
              : 'Enter a valid 6-digit pincode.'
          )}
        </p>

        <select
          className="inp"
          value={addr}
          onChange={e => setAddr(e.target.value)}
        >

          <option>Home: 12 Sample Street</option>

          <option value="new">
            Add a new address
          </option>

        </select>

        {addr === 'new' && (

          <textarea
            required
            className="inp"
            placeholder="House, street, city"
          />

        )}


        <h2>Delivery Option</h2>

        <div className="flex gap-2">

          {[false, true].map(v => (

            <button
              type="button"
              key={String(v)}
              className={'btn ' + (fast === v ? '' : 'alt')}
              onClick={() => setFast(v)}
            >

              {v ? 'Express ₹79' : 'Standard'}

            </button>

          ))}

        </div>


        <h2>Payment Method (Demo)</h2>

        <div className="flex flex-wrap gap-2">

          {[
            'UPI',
            'Card',
            'NetBanking',
            'Cash on Delivery'
          ].map(p => (

            <button
              type="button"
              aria-pressed={p === pay}
              key={p}
              className={'btn ' + (p === pay ? '' : 'alt')}
              onClick={() => setPay(p)}
            >
              {p}
            </button>

          ))}

        </div>


        <p className="text-sm text-orange-700">
          Payment gateway is not connected. No real payment will be taken.
        </p>


        <input
          className="inp"
          placeholder="Coupon (try SAVE10)"
          value={code}
          onChange={e => setCode(e.target.value)}
        />


        {[
          ['MRP total', mrp],
          ['Discount', -(mrp - sub + coupon)],
          ['Delivery fee', fee],
          ['Final payable', total]
        ].map(([l, v]) => (

          <p
            className="flex justify-between"
            key={l}
          >

            <span>{l}</span>

            <b>₹{v}</b>

          </p>

        ))}


        {need && (

          <p className="text-orange-800">
            Attach a prescription before proceeding.
          </p>

        )}


        <button
          className="btn w-full"
          disabled={!ok || need}
        >
          Demo Checkout
        </button>

      </div>

    </form>

  );

}


// ===================================
// CUSTOMER ACCOUNT
// ===================================

export function Account() {

  const {
    products,
    add,
    history,
    user,
    profile,
    authLoading,
    logout,
    openLogin
  } = useStore();

  const availableProducts = products.filter(
    p => Number(p.stock_quantity) > 0
  );

  if (authLoading) {
    return (
      <div className="card text-center">
        Checking account...
      </div>
    );
  }

  return (

    <div className="space-y-5">

      <h1 className="text-3xl font-bold">
        My Account
      </h1>

      {/* CUSTOMER LOGIN */}

      {!user ? (

        <div className="card space-y-3">

          <h2 className="text-xl font-semibold">
            Welcome to Sehat Pharmacy
          </h2>

          <p>
            Login or create an account to access your customer account.
          </p>

          <button
            className="btn"
            onClick={openLogin}
          >
            Login / Sign Up
          </button>

        </div>

      ) : (

        <div className="card space-y-3">

          <h2 className="text-xl font-semibold">
            Account Information
          </h2>

          <p>
            Email: {user.email}
          </p>

          <p>
            Account Type: {profile?.role || 'Customer'}
          </p>

          <button
            className="btn !bg-red-600"
            onClick={logout}
          >
            Logout
          </button>

        </div>

      )}

      {/* ORDER HISTORY */}

      <div className="card space-y-3">

        <h2 className="text-xl font-semibold">
          Order History
        </h2>

        <p>
          No real orders available yet.
        </p>

        <p className="text-sm text-slate-500">
          Order history will be available after the order
          management system is connected.
        </p>

      </div>

      {/* AVAILABLE PRODUCTS */}

      <div className="space-y-3">

        <h2 className="text-xl font-semibold">
          Available Products
        </h2>

        {availableProducts.length === 0 ? (

          <div className="card">
            No products currently available.
          </div>

        ) : (

          <div className="grid md:grid-cols-3 gap-3">

            {availableProducts.map(product => (

              <div
                className="card"
                key={product.id}
              >

                {product.image_url && (

                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-32 w-full object-contain"
                  />

                )}

                <h3 className="font-semibold">
                  {product.name}
                </h3>

                <p>
                  ₹{product.price}
                </p>

                <button
                  className="btn mt-2"
                  onClick={() => add(product.id)}
                >
                  Add to Cart
                </button>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* PRESCRIPTION HISTORY */}

      <div className="card space-y-3">

        <h2 className="text-xl font-semibold">
          Uploaded Prescriptions
        </h2>

        {history.length > 0 ? (

          history.map((h, i) => (

            <p key={i}>
              {h}
            </p>

          ))

        ) : (

          <p>
            No prescriptions uploaded yet.
          </p>

        )}

        <p className="text-xs text-orange-700">
          Prescription upload history is currently demo-only.
        </p>

      </div>

    </div>

  );

}
// ===================================
// ADMIN PRODUCT MANAGEMENT SYSTEM
// ===================================

export function Admin() {
  const {
    products,
    productsLoading,
    productsError
  } = useStore();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const initialForm = {
    name: '',
    brand: '',
    category_id: '',
    description: '',
    salt: '',
    strength: '',
    pack: '',
    form: '',
    uses: '',
    side_effects: '',
    price: '',
    mrp: '',
    stock_quantity: '',
    requires_prescription: false,
    is_active: false,
    image_url: ''
  };

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);

  // LOAD CATEGORIES

  useEffect(() => {
    async function loadCategories() {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('id, name, slug')
          .order('name');

        if (error) throw error;

        setCategories(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, []);

  // FORM INPUT HANDLER

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // RESET FORM

  const resetForm = () => {
    setForm(initialForm);
    setImage(null);
    setEditingId(null);
    setShowForm(false);
    setMessage('');
    setError('');
  };

  // EDIT PRODUCT

  const handleEdit = (product) => {
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      category_id: product.category_id || '',
      description: product.description || '',
      salt: product.salt || '',
      strength: product.strength || '',
      pack: product.pack || '',
      form: product.form || '',
      uses: product.uses || '',
      side_effects: product.side_effects || '',
      price: product.price ?? '',
      mrp: product.mrp ?? '',
      stock_quantity: product.stock_quantity ?? '',
      requires_prescription: product.requires_prescription || false,
      is_active: product.is_active || false,
      image_url: product.image_url || ''
    });

    setEditingId(product.id);
    setImage(null);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // SAVE PRODUCT

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    let uploadedImageUrl = form.image_url;

    try {
      if (
        !form.name.trim() ||
        !form.category_id ||
        form.price === '' ||
        form.mrp === '' ||
        form.stock_quantity === ''
      ) {
        throw new Error('Please fill all required fields.');
      }

      const price = Number(form.price);
      const mrp = Number(form.mrp);
      const stock = Number(form.stock_quantity);

      if (
        !Number.isFinite(price) ||
        !Number.isFinite(mrp) ||
        !Number.isInteger(stock) ||
        price < 0 ||
        mrp < price ||
        stock < 0
      ) {
        throw new Error(
          'Enter valid prices and a non-negative whole-number stock quantity. MRP must be at least the selling price.'
        );
      }

      // IMAGE UPLOAD

      if (image) {
        const extension = image.name.split('.').pop().toLowerCase();

        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/webp'
        ];

        if (!allowedTypes.includes(image.type)) {
          throw new Error('Only JPG, PNG and WebP images are allowed.');
        }

        if (image.size > 5 * 1024 * 1024) {
          throw new Error('Image must be smaller than 5 MB.');
        }

        const fileName =
          `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase
          .storage
          .from('product-images')
          .upload(fileName, image, {
            upsert: false,
            contentType: image.type
          });

        if (uploadError) throw uploadError;

        const { data: imageData } = supabase
          .storage
          .from('product-images')
          .getPublicUrl(fileName);

        uploadedImageUrl = imageData.publicUrl;
      }

      // PRODUCT DATA

      const productData = {
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        category_id: form.category_id,
        description: form.description.trim() || null,
        salt: form.salt.trim() || null,
        strength: form.strength.trim() || null,
        pack: form.pack.trim() || null,
        form: form.form.trim() || null,
        uses: form.uses.trim() || null,
        side_effects: form.side_effects.trim() || null,
        price,
        mrp,
        stock_quantity: stock,
        requires_prescription: form.requires_prescription,
        is_active: form.is_active,
        image_url: uploadedImageUrl || null
      };

      // INSERT OR UPDATE

      if (editingId) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingId);

        if (updateError) throw updateError;

        setMessage('Product updated successfully!');
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([productData]);

        if (insertError) throw insertError;

        setMessage('Product added successfully!');
      }

      setForm(initialForm);
      setImage(null);
      setEditingId(null);
      setShowForm(false);

      // REFRESH PAGE DATA

      window.location.reload();

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;

      window.location.reload();

    } catch (err) {
      setError(err.message);
    }
  };

  // FILTER PRODUCTS

  const filteredProducts = products.filter(product =>
    [
      product.name,
      product.brand,
      product.sku
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = products.filter(p => p.is_active).length;

  const stockCount = products.filter(
    p => Number(p.stock_quantity) <= 5
  ).length;

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-3">

        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="text-slate-600">
            Sehat Pharmacy Product Management
          </p>
        </div>

        <button
          className="btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add New Product
        </button>

      </div>

      {/* ERROR AND SUCCESS */}

      {error && (
        <div className="card bg-red-50 text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="card bg-green-50 text-green-700">
          {message}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

        <div className="card">
          <p className="text-slate-500">Total Loaded Products</p>
          <h2 className="text-3xl font-bold">{products.length}</h2>
        </div>

        <div className="card">
          <p className="text-slate-500">Active Products</p>
          <h2 className="text-3xl font-bold text-green-700">
            {activeCount}
          </h2>
        </div>

        <div className="card">
          <p className="text-slate-500">Low Stock Products</p>
          <h2 className="text-3xl font-bold text-orange-600">
            {stockCount}
          </h2>
        </div>

      </div>

      {/* PRODUCT FORM */}

      {showForm && (

        <form
          onSubmit={handleSave}
          className="card space-y-4"
        >

          <div className="flex justify-between items-center">

            <h2 className="text-2xl font-semibold">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>

            <button
              type="button"
              className="underline"
              onClick={resetForm}
            >
              Close
            </button>

          </div>

          <div className="grid md:grid-cols-2 gap-3">

            <input
              required
              name="name"
              value={form.name}
              onChange={handleChange}
              className="inp"
              placeholder="Product Name *"
            />

            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              className="inp"
              placeholder="Brand"
            />

            <select
              required
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className="inp"
            >
              <option value="">
                {loadingCategories ? 'Loading categories...' : 'Select Category *'}
              </option>

              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              name="salt"
              value={form.salt}
              onChange={handleChange}
              className="inp"
              placeholder="Salt / Composition"
            />

            <input
              name="strength"
              value={form.strength}
              onChange={handleChange}
              className="inp"
              placeholder="Strength (e.g. 500 mg)"
            />

            <input
              name="pack"
              value={form.pack}
              onChange={handleChange}
              className="inp"
              placeholder="Pack Size"
            />

            <input
              name="form"
              value={form.form}
              onChange={handleChange}
              className="inp"
              placeholder="Form (Tablet, Syrup, etc.)"
            />

            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price}
              onChange={handleChange}
              className="inp"
              placeholder="Selling Price ₹ *"
            />

            <input
              name="mrp"
              type="number"
              min="0"
              step="0.01"
              required
              value={form.mrp}
              onChange={handleChange}
              className="inp"
              placeholder="MRP ₹ *"
            />

            <input
              name="stock_quantity"
              type="number"
              min="0"
              step="1"
              required
              value={form.stock_quantity}
              onChange={handleChange}
              className="inp"
              placeholder="Stock Quantity *"
            />

          </div>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="inp"
            placeholder="Product Description"
            rows="3"
          />

          <textarea
            name="uses"
            value={form.uses}
            onChange={handleChange}
            className="inp"
            placeholder="Uses"
            rows="2"
          />

          <textarea
            name="side_effects"
            value={form.side_effects}
            onChange={handleChange}
            className="inp"
            placeholder="Side Effects / Warnings"
            rows="2"
          />

          {/* IMAGE */}

          <div className="space-y-2">

            <label className="font-semibold">
              Product Image
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={e => setImage(e.target.files?.[0] || null)}
              className="inp"
            />

            {form.image_url && !image && (
              <img
                src={form.image_url}
                alt="Current product"
                className="h-24 object-contain"
              />
            )}

            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt="New product preview"
                className="h-24 object-contain"
              />
            )}

          </div>

          {/* CHECKBOXES */}

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="requires_prescription"
              checked={form.requires_prescription}
              onChange={handleChange}
            />
            Prescription Required
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
            />
            Make Product Active
          </label>

          <p className="text-sm text-orange-700">
            Only activate products after verifying their identity,
            licence requirements, pricing, stock and prescription status.
          </p>

          <button
            type="submit"
            disabled={saving || loadingCategories || categories.length === 0}
            className="btn w-full"
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Save Product'}
          </button>

        </form>

      )}

      {/* PRODUCT INVENTORY */}

      <div className="card space-y-4">

        <h2 className="text-2xl font-semibold">
          Product Inventory
        </h2>

        <input
          className="inp"
          placeholder="Search product name, brand or SKU..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {productsLoading && <p>Loading products...</p>}

        {productsError && (
          <p className="text-red-600">{productsError}</p>
        )}

        {!productsLoading && filteredProducts.map(product => (

          <div
            key={product.id}
            className="border-b py-4 flex flex-wrap justify-between gap-3"
          >

            <div className="flex gap-3">

              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-16 h-16 object-contain rounded"
                />
              )}

              <div>

                <h3 className="font-semibold">
                  {product.name}
                </h3>

                <p className="text-sm text-slate-600">
                  SKU: {product.sku || 'Not assigned'}
                </p>

                <p className="text-sm">
                  Price: ₹{product.price} | MRP: ₹{product.mrp}
                </p>

                <p className="text-sm">
                  Stock: {product.stock_quantity}
                </p>

                <p className={
                  product.is_active
                    ? 'text-green-700 text-sm'
                    : 'text-red-600 text-sm'
                }>
                  {product.is_active ? 'Active' : 'Inactive'}
                </p>

              </div>

            </div>

            <div className="flex gap-2 items-center">

              <button
                className="btn"
                onClick={() => handleEdit(product)}
              >
                Edit
              </button>

              <button
                className="btn !bg-red-600"
                onClick={() => handleDelete(product.id)}
              >
                Delete
              </button>

            </div>

          </div>

        ))}

        {!productsLoading && filteredProducts.length === 0 && (
          <p>No products found.</p>
        )}

      </div>

    </div>
  );

}
// ===================================
// POLICY PAGE
// ===================================

export function Policy() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <h1 className="text-3xl font-bold">
        Policies & Information
      </h1>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">
          Privacy Policy
        </h2>

        <p>
          Sehat Pharmacy respects customer privacy and aims to
          protect personal information.
        </p>

        <p>
          Customer information may be collected for order
          processing, delivery and customer support.
        </p>

        <p>
          Prescription documents must be stored securely and
          accessed only by authorised personnel.
        </p>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">
          Terms & Conditions
        </h2>

        <p>
          Customers must provide accurate contact and delivery
          information when placing an order.
        </p>

        <p>
          Product availability, pricing and delivery timelines
          must be confirmed before an order is accepted.
        </p>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">
          Prescription Policy
        </h2>

        <p>
          Prescription-required medicines must only be supplied
          after verification by an authorised pharmacist.
        </p>

        <p>
          Uploading a prescription does not mean that an order
          has been approved.
        </p>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">
          Contact Information
        </h2>

        <p>
          Sehat Pharmacy customer support details will be
          published here before commercial launch.
        </p>
      </section>

      <p className="text-sm text-orange-700">
        Important: This is placeholder policy content, not a
        legally reviewed policy. Final legal documents must be
        prepared and verified before commercial launch.
      </p>

    </div>
  );
}