import React, { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { formatIDR } from '../utils/currency';

export default function Checkout() {
  const { cart, removeFromCart, token, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
  });

  const [couriers, setCouriers] = useState([]);
  const [selectedCourier, setSelectedCourier] = useState('');
  const [shippingCost, setShippingCost] = useState(0);
  const [loadingRates, setLoadingRates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Calculate Subtotal
  const subtotal = cart.reduce((sum, item) => sum + parseFloat(item.base_price), 0);

  // Trigger rates query when city & postal code are filled
  useEffect(() => {
    if (formData.city && formData.postalCode) {
      setLoadingRates(true);
      setErrorMessage('');
      fetch(`${apiUrl}/checkout/rates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          city: formData.city,
          postal_code: formData.postalCode,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          const rates = Array.isArray(data) ? data : (data.rates || []);
          setCouriers(rates);
          if (rates.length > 0) {
            setSelectedCourier(rates[0].code);
            setShippingCost(rates[0].cost);
          }
        })
        .catch((err) => console.error(err))
        .finally(() => setLoadingRates(false));
    }
  }, [formData.city, formData.postalCode, apiUrl, token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCourierChange = (code) => {
    setSelectedCourier(code);
    const courierObj = couriers.find((c) => c.code === code);
    if (courierObj) {
      setShippingCost(courierObj.cost);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!formData.firstName || !formData.address || !formData.city || !formData.postalCode) {
      setErrorMessage('Please fill in all shipping details.');
      return;
    }

    if (!selectedCourier) {
      setErrorMessage('Please select a courier.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${apiUrl}/checkout/place`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          shipping_name: `${formData.firstName} ${formData.lastName}`.trim(),
          shipping_address: formData.address,
          shipping_city: formData.city,
          shipping_postal_code: formData.postalCode,
          courier: selectedCourier,
          items: cart.map((item) => ({ id: item.id })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order.');
      }

      window.location.href = data.payment_url;
      
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tax = subtotal * 0.05;
  const total = subtotal + shippingCost + tax;

  if (cart.length === 0) {
    return (
      <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
        <div className="glass-panel-strong max-w-md mx-auto p-10 rounded-2xl text-center animate-fade-in-up">
          <span className="material-symbols-outlined text-[72px] text-secondary/40 block mb-4">shopping_cart</span>
          <h2 className="font-display-lg text-[24px] font-extrabold text-on-surface mb-2">Your Cart is Empty</h2>
          <p className="text-sm text-on-surface-variant font-body-md mb-8">Go find your grails in the marketplace first.</p>
          <Link 
            to="/browse"
            className="inline-flex items-center gap-2 bg-secondary text-white font-bold px-8 py-3.5 rounded-xl glow-button hover:scale-[1.02] active:scale-95 transition-all font-headline-md text-[14px]"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            Browse Sneakers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-[72px] pb-16 min-h-screen">
      {/* Secure Checkout Header */}
      <div className="bg-white/30 backdrop-blur-sm border-b border-white/20 py-4">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 flex items-center justify-between">
          <Link to="/" className="font-display-lg text-[28px] font-extrabold text-secondary">GutShoes</Link>
          <div className="flex items-center gap-2 font-label-sm text-[11px] text-on-surface-variant uppercase tracking-[0.15em]">
            <span className="material-symbols-outlined text-[16px]">lock</span>
            Secure Encryption Active
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Checkout Details */}
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
            {/* Section: Shipping Info */}
            <section className="glass-panel-strong p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary text-[22px]">local_shipping</span>
                <h2 className="font-headline-md text-lg font-bold text-on-surface">Shipping Details</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">First Name</label>
                  <input 
                    type="text" 
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
                    placeholder="Alex" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Last Name</label>
                  <input 
                    type="text" 
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
                    placeholder="Vance" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Street Address</label>
                  <input 
                    type="text" 
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
                    placeholder="123 Velocity Way" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">City</label>
                  <input 
                    type="text" 
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
                    placeholder="Jakarta Selatan" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Postal Code</label>
                  <input 
                    type="text" 
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
                    placeholder="12190" 
                  />
                </div>
              </div>
            </section>

            {/* Section: Courier Selection */}
            <section className="glass-panel-strong p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary text-[22px]">bolt</span>
                <h2 className="font-headline-md text-lg font-bold text-on-surface">Delivery Method</h2>
              </div>
              
              {loadingRates ? (
                <div className="text-center py-8">
                  <span className="material-symbols-outlined text-secondary animate-spin text-[32px]">progress_activity</span>
                  <p className="text-xs mt-2 text-on-surface-variant font-body-md">Calculating local shipping fees...</p>
                </div>
              ) : couriers.length === 0 ? (
                <div className="text-center py-8 bg-white/30 rounded-xl border border-white/20">
                  <span className="material-symbols-outlined text-on-surface-variant/40 text-[32px] block mb-2">local_shipping</span>
                  <p className="text-xs text-on-surface-variant font-body-md">
                    Enter your city & postal code above to fetch shipping options.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {couriers.map((courier) => (
                    <label 
                      key={courier.code} 
                      className={`relative flex items-center p-4 bg-white/80 rounded-xl cursor-pointer border-2 transition-all group ${
                        selectedCourier === courier.code 
                          ? 'border-secondary shadow-lg ring-2 ring-secondary/10' 
                          : 'border-outline-variant/20 hover:border-secondary/40'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="courier" 
                        checked={selectedCourier === courier.code}
                        onChange={() => handleCourierChange(courier.code)}
                        className="hidden" 
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-on-surface capitalize font-headline-md">{courier.code} Courier</span>
                          {courier.tag && (
                            <span className="font-label-sm text-[9px] text-tertiary bg-tertiary/10 px-2 py-0.5 rounded-full uppercase font-bold">{courier.tag}</span>
                          )}
                        </div>
                        <p className="text-[12px] text-on-surface-variant mt-0.5 font-body-md">{courier.etd}</p>
                      </div>
                      <span className="ml-4 font-extrabold text-secondary font-headline-md">{formatIDR(courier.cost)}</span>
                    </label>
                  ))}
                </div>
              )}
            </section>

            {/* Section: Payment Method */}
            <section className="glass-panel-strong p-6 rounded-2xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary text-[22px]">payments</span>
                <h2 className="font-headline-md text-lg font-bold text-on-surface">Payment Method</h2>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/80 rounded-xl border-2 border-secondary">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary text-[24px]">credit_card</span>
                  <div>
                    <p className="font-bold text-sm font-headline-md">Pakasir.com Gateway</p>
                    <p className="text-[12px] text-on-surface-variant font-body-md">Simulated online e-wallet / bank transfer</p>
                  </div>
                </div>
                <span className="font-label-sm text-[10px] font-bold text-secondary uppercase tracking-wider">Active</span>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5 sticky top-[88px] animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/30">
              {/* Header */}
              <div className="bg-gradient-to-br from-secondary to-[#4648d4] p-6 flex justify-between items-center text-white">
                <h3 className="font-headline-md text-lg font-bold">Order Summary</h3>
                <span className="bg-white/20 px-3 py-1 rounded-full font-label-sm text-[11px] font-bold">{cart.length} ITEMS</span>
              </div>
              
              {/* Items List */}
              <div className="bg-white/50 backdrop-blur-xl p-6 space-y-4 max-h-64 overflow-y-auto custom-scrollbar">
                {cart.map((item) => {
                  const img = item.media && item.media[0] ? item.media[0].file_url : 'https://placehold.co/600';
                  return (
                    <div key={item.id} className="flex gap-4 items-center border-b border-on-surface/5 pb-4 last:border-0 last:pb-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-surface-container-high/50 p-1">
                        <img className="w-full h-full object-contain" src={img} alt={item.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-on-surface truncate">{item.name}</h4>
                        <p className="text-[11px] text-on-surface-variant font-label-sm uppercase tracking-wider">
                          SIZE: US {item.size} | {item.condition}
                        </p>
                        <p className="font-extrabold text-secondary mt-0.5 text-sm">{formatIDR(item.base_price)}</p>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-on-surface-variant hover:text-error cursor-pointer p-1.5 rounded-lg hover:bg-error/5 transition-all"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Calculations & Submit */}
              <div className="bg-white/40 backdrop-blur-xl p-6 border-t border-white/30 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-body-md">Subtotal</span>
                    <span className="font-bold font-label-sm">{formatIDR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-body-md">Shipping</span>
                    <span className="font-bold font-label-sm">{formatIDR(shippingCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-body-md">Tax (Est.)</span>
                    <span className="font-bold font-label-sm">{formatIDR(tax)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-on-surface/10">
                    <span className="font-bold text-on-surface">Total Due</span>
                    <span className="text-[24px] font-display-lg font-extrabold text-secondary">{formatIDR(total)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="text-[12px] text-error font-bold bg-error/5 p-3 rounded-xl border border-error/10 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    {errorMessage}
                  </div>
                )}

                <button 
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-secondary to-[#4648d4] text-white font-headline-md text-[16px] font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 glow-button cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                      REDIRECTING...
                    </>
                  ) : (
                    <>
                      PLACE ORDER & PAY
                      <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </>
                  )}
                </button>

                <div className="text-center">
                  <p className="font-label-sm text-[10px] text-on-surface-variant flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">lock</span>
                    Secured by GS-Vault Technology
                  </p>
                </div>
              </div>
            </div>

            {/* Carbon Neutral Note */}
            <div className="mt-4 flex items-start gap-3 px-2 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <span className="material-symbols-outlined text-tertiary text-[18px] mt-0.5">eco</span>
              <p className="text-[12px] text-on-surface-variant font-body-md leading-relaxed">
                Your order supports carbon-neutral sneaker engineering initiatives.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
