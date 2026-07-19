import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function AdminDashboard() {
  const { token, apiUrl, user } = useContext(CartContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  
  // Tab data state
  const [products, setProducts] = useState([]);
  const [consignors, setConsignors] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Modal / Form triggers
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddConsignor, setShowAddConsignor] = useState(false);
  const [verifyingProduct, setVerifyingProduct] = useState(null);
  const [managingOrder, setManagingOrder] = useState(null);

  // Forms inputs
  const [productForm, setProductForm] = useState({
    name: '', brand: '', category: '', size: '', base_price: '',
    condition: 'Deadstock', inventory_type: 'stock', consignor_id: '',
    cost_basis: '', imagesInput: '',
  });

  const [consignorForm, setConsignorForm] = useState({
    name: '', contact_info: '', bank_info: ''
  });

  const [verificationChecklist, setVerificationChecklist] = useState({
    stitching: false, glue: false, sole: false, logo: false, tag: false, smell: false
  });
  const [verificationNotes, setVerificationNotes] = useState('');

  const [orderShippingForm, setOrderShippingForm] = useState({
    status: 'paid', tracking_number: ''
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Protect Admin route
  useEffect(() => {
    if (!token || (user && user.role !== 'admin')) {
      navigate('/login');
    }
  }, [token, user, navigate]);

  // Load dashboard data
  const loadStats = () => {
    fetch(`${apiUrl}/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error(err));
  };

  const loadProducts = () => {
    fetch(`${apiUrl}/admin/products`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : (data.products || [])))
      .catch((err) => console.error(err));
  };

  const loadConsignors = () => {
    fetch(`${apiUrl}/admin/consignors`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setConsignors(Array.isArray(data) ? data : (data.consignors || [])))
      .catch((err) => console.error(err));
  };

  const loadPayouts = () => {
    fetch(`${apiUrl}/admin/payouts`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setPayouts(Array.isArray(data) ? data : (data.payouts || [])))
      .catch((err) => console.error(err));
  };

  const loadOrders = () => {
    fetch(`${apiUrl}/admin/orders`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data : (data.orders || [])))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    if (token) {
      loadStats();
      loadProducts();
      loadConsignors();
      loadPayouts();
      loadOrders();
    }
  }, [token, apiUrl]);

  // Submissions
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const images = productForm.imagesInput 
      ? productForm.imagesInput.split(',').map((url) => url.trim()) 
      : [];

    try {
      const response = await fetch(`${apiUrl}/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...productForm,
          images: images.length > 0 ? images : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add product.');
      }

      setSuccessMsg('Product added successfully as pending verification!');
      setShowAddProduct(false);
      setProductForm({
        name: '', brand: '', category: '', size: '', base_price: '',
        condition: 'Deadstock', inventory_type: 'stock', consignor_id: '',
        cost_basis: '', imagesInput: '',
      });
      loadProducts();
      loadStats();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddConsignor = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${apiUrl}/admin/consignors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(consignorForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add consignor.');
      }

      setSuccessMsg('Consignor registered successfully!');
      setShowAddConsignor(false);
      setConsignorForm({ name: '', contact_info: '', bank_info: '' });
      loadConsignors();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${apiUrl}/admin/products/${verifyingProduct.id}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          checklist: verificationChecklist,
          notes: verificationNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to complete verification.');
      }

      setSuccessMsg('Sneaker verified and listed on marketplace!');
      setVerifyingProduct(null);
      setVerificationChecklist({
        stitching: false, glue: false, sole: false, logo: false, tag: false, smell: false
      });
      setVerificationNotes('');
      loadProducts();
      loadStats();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleOrderShippingSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${apiUrl}/admin/orders/${managingOrder.id}/shipping`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(orderShippingForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update order.');
      }

      setSuccessMsg('Order shipping status updated successfully!');
      setManagingOrder(null);
      loadOrders();
      loadPayouts();
      loadStats();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const triggerPayoutPayment = async (payoutId) => {
    if (!window.confirm('Mark this consignment payout as fully settled/paid?')) return;
    try {
      const response = await fetch(`${apiUrl}/admin/payouts/${payoutId}/pay`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setSuccessMsg('Payout status marked as paid.');
        loadPayouts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <main className="pt-[72px] pb-16 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
        <h1 className="font-display-lg text-[28px] md:text-[36px] font-extrabold text-on-surface">GutShoes Console</h1>
        <span className="font-label-sm text-[11px] text-secondary bg-secondary/10 px-4 py-1.5 rounded-full border border-secondary/20 font-bold uppercase tracking-wider self-start md:self-center">
          Solo-Admin Workflow Active
        </span>
      </div>

      {successMsg && (
        <div className="bg-white/40 border-l-4 border-tertiary p-md rounded-r-xl mb-lg font-bold text-sm text-[#005b6b]">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="bg-white/40 border-l-4 border-error p-md rounded-r-xl mb-lg font-bold text-sm text-error">
          {errorMsg}
        </div>
      )}

      {/* Tabs list */}
      <div className="flex gap-sm border-b border-black/5 pb-sm mb-lg overflow-x-auto no-scrollbar">
        {['overview', 'products', 'consignors', 'payouts', 'orders'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-lg py-sm rounded-lg text-sm font-semibold capitalize transition-all cursor-pointer ${
              activeTab === tab ? 'bg-secondary text-white shadow-lg' : 'glass-panel text-on-surface hover:bg-white/40'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
            <div className="glass-panel p-md rounded-2xl flex flex-col justify-center">
              <span className="font-label-sm text-xs text-on-surface-variant uppercase tracking-widest">Total Sales</span>
              <span className="font-display-lg text-3xl font-extrabold text-secondary mt-xs block">{formatIDR(stats.total_sales)}</span>
            </div>
            <div className="glass-panel p-lg rounded-xl">
              <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">Pending Verifications</span>
              <span className="font-display-lg text-3xl font-extrabold text-secondary mt-xs block">{stats.pending_verifications_count} pairs</span>
            </div>
            <div className="glass-panel p-lg rounded-xl">
              <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">Listed Catalog items</span>
              <span className="font-display-lg text-3xl font-extrabold text-secondary mt-xs block">{stats.listed_count} listed</span>
            </div>
            <div className="glass-panel p-lg rounded-xl">
              <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">Consignment items</span>
              <span className="font-display-lg text-3xl font-extrabold text-secondary mt-xs block">{stats.consignments_count} active</span>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-lg">
            <h3 className="font-headline-md font-bold mb-md text-base">Quick Operator Dashboard Guidance</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              As a solo operator, your priority is authentication checks and consignment tracking. 
              Go to the <strong>Products</strong> tab to add inventory or trigger the <strong>Authenticity Verification Checklist</strong>. 
              Go to <strong>Orders</strong> to manage shipments and register JNE/J&T/SiCepat tracking numbers, which will automatically finalize consignor payouts.
            </p>
          </div>
        </div>
      )}

      {/* Tab: Products */}
      {activeTab === 'products' && (
        <div className="space-y-lg">
          <div className="flex justify-between items-center">
            <h3 className="font-headline-md text-lg font-bold">Catalog Inventory</h3>
            <button 
              onClick={() => setShowAddProduct(true)}
              className="bg-secondary text-white px-lg py-sm rounded-lg text-xs font-semibold hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-sm">add</span> ADD SNEAKER
            </button>
          </div>

          <div className="glass-panel rounded-xl overflow-x-auto border border-white/20">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/40 border-b border-black/5 font-label-sm text-xs font-bold text-on-surface-variant">
                  <th className="p-md">Name</th>
                  <th className="p-md">Brand</th>
                  <th className="p-md">Size</th>
                  <th className="p-md">Price</th>
                  <th className="p-md">Type</th>
                  <th className="p-md">Status</th>
                  <th className="p-md">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 font-medium">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-white/10 transition-colors">
                    <td className="p-md">{p.name}</td>
                    <td className="p-md text-on-surface-variant">{p.brand}</td>
                    <td className="p-md">US {p.size}</td>
                    <td className="p-md">{formatIDR(p.base_price)}</td>
                    <td className="p-md capitalize">{p.inventory_type}</td>
                    <td className="p-md">
                      <span className={`px-sm py-0.5 rounded-full text-[10px] uppercase font-bold ${
                        p.status === 'listed' ? 'bg-tertiary-container/30 text-tertiary' :
                        p.status === 'sold' ? 'bg-[#005b6b]/20 text-[#005b6b]' :
                        p.status === 'reserved' ? 'bg-secondary-container/20 text-[#6063ee]' :
                        'bg-error-container/20 text-error'
                      }`}>
                        {p.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-md">
                      {p.status === 'pending_verification' && (
                        <button
                          onClick={() => setVerifyingProduct(p)}
                          className="bg-tertiary text-white px-md py-xs rounded text-xs font-semibold hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-xs"
                        >
                          <span className="material-symbols-outlined text-xs">verified</span> VERIFY
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Consignors */}
      {activeTab === 'consignors' && (
        <div className="space-y-lg">
          <div className="flex justify-between items-center">
            <h3 className="font-headline-md text-lg font-bold">Consignor Profiles</h3>
            <button 
              onClick={() => setShowAddConsignor(true)}
              className="bg-secondary text-white px-lg py-sm rounded-lg text-xs font-semibold hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-sm">add_circle</span> REGISTER CONSIGNOR
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {consignors.map((c) => (
              <div key={c.id} className="glass-panel p-md rounded-xl space-y-sm text-sm">
                <div className="flex justify-between border-b border-black/5 pb-xs">
                  <h4 className="font-bold text-base">{c.name}</h4>
                  <span className="text-xs text-on-surface-variant font-label-sm">ID: {c.id}</span>
                </div>
                <div>
                  <span className="text-xs text-on-surface-variant font-bold">Contact Info:</span>
                  <p className="text-xs mt-0.5">{c.contact_info || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs text-on-surface-variant font-bold">Bank / Payout target:</span>
                  <p className="text-xs mt-0.5 font-semibold text-secondary">{c.bank_info || 'N/A'}</p>
                </div>
                <div className="text-xs text-on-surface-variant pt-sm border-t border-black/5 font-semibold">
                  Linked Products: {c.products ? c.products.length : 0} items listed
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Payouts */}
      {activeTab === 'payouts' && (
        <div className="space-y-lg">
          <h3 className="font-headline-md text-lg font-bold">Consignment Settlements</h3>
          
          <div className="glass-panel rounded-xl overflow-x-auto border border-white/20">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/40 border-b border-black/5 font-label-sm text-xs font-bold text-on-surface-variant">
                  <th className="p-md">Consignor</th>
                  <th className="p-md">Sneaker</th>
                  <th className="p-md">Payout Amount</th>
                  <th className="p-md">Payout Trigger</th>
                  <th className="p-md">Status</th>
                  <th className="p-md">Settle Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 font-medium">
                {payouts.map((pay) => (
                  <tr key={pay.id} className="hover:bg-white/10 transition-colors">
                    <td className="p-md">{pay.consignor?.name}</td>
                    <td className="p-md">Order #{pay.order_id}</td>
                    <td className="p-md font-bold text-secondary">{formatIDR(pay.agreed_amount)}</td>
                    <td className="p-md font-label-sm text-xs capitalize">{pay.trigger_event.replace('_', ' ')}</td>
                    <td className="p-md">
                      <span className={`px-sm py-0.5 rounded-full text-[10px] uppercase font-bold ${
                        pay.status === 'paid' ? 'bg-tertiary-container/30 text-tertiary' : 'bg-error-container/20 text-error'
                      }`}>
                        {pay.status}
                      </span>
                    </td>
                    <td className="p-md">
                      {pay.status === 'pending' && (
                        <button
                          onClick={() => triggerPayoutPayment(pay.id)}
                          className="bg-secondary text-white px-md py-xs rounded text-xs font-semibold hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-lg">
          <h3 className="font-headline-md text-lg font-bold">Fulfillment Orders</h3>

          <div className="glass-panel rounded-xl overflow-x-auto border border-white/20">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/40 border-b border-black/5 font-label-sm text-xs font-bold text-on-surface-variant">
                  <th className="p-md">ID</th>
                  <th className="p-md">Recipient</th>
                  <th className="p-md">Total Paid</th>
                  <th className="p-md">Courier</th>
                  <th className="p-md">Tracking Number</th>
                  <th className="p-md">Fulfillment</th>
                  <th className="p-md">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 font-medium">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/10 transition-colors">
                    <td className="p-md font-label-sm">#{ord.id}</td>
                    <td className="p-md">{ord.shipping_name}</td>
                    <td className="p-md font-bold text-secondary">{formatIDR(ord.total)}</td>
                    <td className="p-md capitalize">{ord.courier}</td>
                    <td className="p-md font-label-sm text-xs text-on-surface-variant">
                      {ord.tracking_number || 'Pending Dispatch'}
                    </td>
                    <td className="p-md">
                      <span className={`px-sm py-0.5 rounded-full text-[10px] uppercase font-bold ${
                        ord.status === 'delivered' ? 'bg-tertiary-container/30 text-tertiary' :
                        ord.status === 'shipped' ? 'bg-secondary-container/20 text-[#6063ee]' :
                        ord.status === 'paid' ? 'bg-white/50 border border-black/10' :
                        'bg-error-container/20 text-error'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-md">
                      <button
                        onClick={() => {
                          setManagingOrder(ord);
                          setOrderShippingForm({
                            status: ord.status,
                            tracking_number: ord.tracking_number || ''
                          });
                        }}
                        className="bg-white/40 border border-black/10 text-xs px-md py-xs rounded font-semibold cursor-pointer hover:bg-white/60 active:scale-95 transition-all"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Product */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            <button 
              onClick={() => setShowAddProduct(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-secondary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h3 className="font-display-lg text-lg font-extrabold mb-lg">Add Sneaker to Inventory</h3>
            
            <form onSubmit={handleAddProduct} className="space-y-md text-sm">
              <div className="grid grid-cols-2 gap-md">
                <div className="col-span-2">
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Sneaker Model Name</label>
                  <input 
                    type="text" 
                    value={productForm.name} 
                    onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm" 
                    placeholder="Air Jordan 1 Retro Chicago"
                    required 
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Brand</label>
                  <input 
                    type="text" 
                    value={productForm.brand} 
                    onChange={(e) => setProductForm({...productForm, brand: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm" 
                    placeholder="Jordan"
                    required 
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Size (US)</label>
                  <input 
                    type="text" 
                    value={productForm.size} 
                    onChange={(e) => setProductForm({...productForm, size: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm" 
                    placeholder="10"
                    required 
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Base Listing Price (IDR)</label>
                  <input 
                    type="number" 
                    value={productForm.base_price} 
                    onChange={(e) => setProductForm({...productForm, base_price: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm" 
                    placeholder="180"
                    required 
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Category</label>
                  <input 
                    type="text" 
                    value={productForm.category} 
                    onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm" 
                    placeholder="Retro" 
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Inventory Type</label>
                  <select 
                    value={productForm.inventory_type}
                    onChange={(e) => setProductForm({...productForm, inventory_type: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                  >
                    <option value="stock">Owned Stock</option>
                    <option value="consignment">Consignment</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Condition</label>
                  <select 
                    value={productForm.condition}
                    onChange={(e) => setProductForm({...productForm, condition: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                  >
                    <option value="Deadstock">Deadstock (New)</option>
                    <option value="New In Box">New In Box</option>
                    <option value="Lightly Used">Lightly Used</option>
                  </select>
                </div>
              </div>

              {productForm.inventory_type === 'consignment' ? (
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Link Consignor</label>
                  <select 
                    value={productForm.consignor_id}
                    onChange={(e) => setProductForm({...productForm, consignor_id: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                    required
                  >
                    <option value="">-- Choose Consignor --</option>
                    {consignors.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Cost Basis (IDR)</label>
                  <input 
                    type="number" 
                    value={productForm.cost_basis}
                    onChange={(e) => setProductForm({...productForm, cost_basis: e.target.value})}
                    className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                    placeholder="100"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">
                  Sneaker Image URLs (Comma separated for 360 sequence viewer)
                </label>
                <textarea 
                  value={productForm.imagesInput}
                  onChange={(e) => setProductForm({...productForm, imagesInput: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm h-20"
                  placeholder="URL1, URL2, URL3"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-secondary text-white font-bold py-3 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-all shadow-[0_16px_32px_rgba(99,102,241,0.3)]"
              >
                SUBMIT NEW SNEAKER
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Consignor */}
      {showAddConsignor && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button 
              onClick={() => setShowAddConsignor(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-secondary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h3 className="font-display-lg text-lg font-extrabold mb-lg">Register Consignor Profile</h3>
            
            <form onSubmit={handleAddConsignor} className="space-y-md text-sm">
              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Consignor Name</label>
                <input 
                  type="text" 
                  value={consignorForm.name}
                  onChange={(e) => setConsignorForm({...consignorForm, name: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                  placeholder="Ahmad Dhani"
                  required
                />
              </div>
              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Contact Information (Email/Phone)</label>
                <textarea 
                  value={consignorForm.contact_info}
                  onChange={(e) => setConsignorForm({...consignorForm, contact_info: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm h-16"
                  placeholder="ahmad@dewa19.com, +628999999"
                />
              </div>
              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Settlement Bank Details</label>
                <textarea 
                  value={consignorForm.bank_info}
                  onChange={(e) => setConsignorForm({...consignorForm, bank_info: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm h-16"
                  placeholder="BCA 9876543210 (Ahmad Dhani)"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full bg-secondary text-white font-bold py-3 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-all"
              >
                REGISTER PROFILE
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Verification Checklist Drawer */}
      {verifyingProduct && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl p-6 relative">
            <button 
              onClick={() => setVerifyingProduct(null)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-secondary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            
            <div className="flex items-center gap-sm mb-md border-b border-black/5 pb-sm">
              <span className="material-symbols-outlined text-secondary text-2xl">verified</span>
              <h3 className="font-display-lg text-lg font-extrabold">Authentication Audit</h3>
            </div>
            <p className="text-xs text-on-surface-variant mb-lg">
              Checking: <strong>{verifyingProduct.name}</strong> (Size US {verifyingProduct.size}). Inspect criteria and mark passed.
            </p>

            <form onSubmit={handleVerifySubmit} className="space-y-md text-sm">
              <div className="grid grid-cols-2 gap-sm">
                {Object.keys(verificationChecklist).map((key) => (
                  <label 
                    key={key} 
                    className={`flex items-center gap-sm p-sm rounded-lg border-2 cursor-pointer transition-all ${
                      verificationChecklist[key] 
                        ? 'border-tertiary bg-white/40' 
                        : 'border-transparent bg-white/20 hover:bg-white/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={verificationChecklist[key]}
                      onChange={(e) => setVerificationChecklist({
                        ...verificationChecklist,
                        [key]: e.target.checked
                      })}
                      className="rounded text-tertiary focus:ring-tertiary w-5 h-5"
                    />
                    <span className="capitalize font-bold text-xs font-label-sm">{key} checks</span>
                  </label>
                ))}
              </div>

              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Verifier Inspection Notes</label>
                <textarea 
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm h-20"
                  placeholder="Stitching and accessories match authentic specs. Condition is Deadstock."
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-tertiary hover:bg-[#005b6b] text-white font-bold py-3 rounded-xl transition-all cursor-pointer shadow-[0_16px_32px_rgba(6,182,212,0.3)]"
              >
                CONFIRM AUTHENTICITY & PUBLISH
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Order Shipping and Fulfillment */}
      {managingOrder && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button 
              onClick={() => setManagingOrder(null)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-secondary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h3 className="font-display-lg text-lg font-extrabold mb-lg">Manage Order #{managingOrder.id}</h3>
            
            <form onSubmit={handleOrderShippingSubmit} className="space-y-md text-sm">
              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Fulfillment Status</label>
                <select
                  value={orderShippingForm.status}
                  onChange={(e) => setOrderShippingForm({...orderShippingForm, status: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                >
                  <option value="paid">Paid (Awaiting Dispatch)</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered (Settles Payout)</option>
                  <option value="cancelled">Cancelled (Restores Stock)</option>
                </select>
              </div>

              <div>
                <label className="block font-label-sm text-xs text-on-surface-variant mb-xs">Courier Tracking Number</label>
                <input 
                  type="text"
                  value={orderShippingForm.tracking_number}
                  onChange={(e) => setOrderShippingForm({...orderShippingForm, tracking_number: e.target.value})}
                  className="w-full bg-white/80 border-none rounded-lg p-md focus:ring-2 focus:ring-secondary text-sm"
                  placeholder="JNE123456789"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-secondary text-white font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                UPDATE FULFILLMENT ORDER
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
    </main>
  );
}
