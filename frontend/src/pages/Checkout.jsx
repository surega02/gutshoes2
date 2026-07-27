import React, { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { formatIDR } from '../utils/currency';

export default function Checkout() {
  const { cart, removeFromCart, token, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  // 15-minute Hold Timer countdown
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    province: 'DKI Jakarta',
    city: 'Jakarta Selatan',
    district: 'Kebayoran Baru',
    postalCode: '12190',
    phone: '',
  });

  const [courierOptions, setCourierOptions] = useState([]);
  const [selectedCourier, setSelectedCourier] = useState('JNE');
  const [selectedService, setSelectedService] = useState('REG');
  const [includeInsurance, setIncludeInsurance] = useState(false);
  const [shippingCost, setShippingCost] = useState(20000);
  const [insuranceCost, setInsuranceCost] = useState(0);
  const [loadingRates, setLoadingRates] = useState(false);

  // Voucher states
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherError, setVoucherError] = useState('');
  const [validatingVoucher, setValidatingVoucher] = useState(false);

  // Payment channel
  const [paymentChannel, setPaymentChannel] = useState('qris');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Subtotal
  const subtotal = cart.reduce((sum, item) => sum + parseFloat(item.base_price), 0);

  // Fetch Shipping Rates
  useEffect(() => {
    if (formData.city && formData.postalCode && cart.length > 0) {
      setLoadingRates(true);
      fetch(`${apiUrl}/checkout/rates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          city_id: formData.city,
          weight_grams: cart.length * 1500,
          subtotal: subtotal,
          include_insurance: includeInsurance,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.rates && data.rates.length > 0) {
            setCourierOptions(data.rates);
            setInsuranceCost(data.insurance_cost || 0);

            // Auto-select rate match
            const matchedRate = data.rates.find(
              (r) => r.courier === selectedCourier && r.service === selectedService
            ) || data.rates[0];

            setSelectedCourier(matchedRate.courier);
            setSelectedService(matchedRate.service);
            setShippingCost(matchedRate.cost);
          }
        })
        .catch((err) => console.error('Error fetching rates:', err))
        .finally(() => setLoadingRates(false));
    }
  }, [formData.city, formData.postalCode, includeInsurance, subtotal, cart.length, apiUrl]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRateSelect = (courier, service, cost) => {
    setSelectedCourier(courier);
    setSelectedService(service);
    setShippingCost(cost);
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setValidatingVoucher(true);
    setVoucherError('');

    try {
      const res = await fetch(`${apiUrl}/vouchers/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: voucherCode,
          subtotal: subtotal,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Voucher tidak valid.');
      }

      setAppliedVoucher(data);
      setVoucherDiscount(data.discount_amount);
      setVoucherError('');
    } catch (err) {
      setVoucherError(err.message);
      setAppliedVoucher(null);
      setVoucherDiscount(0);
    } finally {
      setValidatingVoucher(false);
    }
  };

  const grandTotal = Math.max(0, subtotal + shippingCost + insuranceCost - voucherDiscount);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!formData.firstName || !formData.address || !formData.city || !formData.postalCode) {
      setErrorMessage('Harap lengkapi formulir pengiriman.');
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
          shipping_address: `${formData.address}, ${formData.district}`,
          shipping_city: formData.city,
          shipping_postal_code: formData.postalCode,
          province_id: formData.province,
          city_id: formData.city,
          district_id: formData.district,
          courier: selectedCourier,
          courier_service: selectedService,
          include_insurance: includeInsurance,
          payment_channel: paymentChannel,
          voucher_code: appliedVoucher ? appliedVoucher.code : null,
          items: cart.map((item) => ({ id: item.id })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal memproses pesanan.');
      }

      // Redirect to Pakasir Simulator
      window.location.href = data.payment.payment_url;

    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
        <div className="bg-white max-w-md mx-auto p-10 rounded-2xl text-center border border-slate-200 shadow-sm">
          <span className="material-symbols-outlined text-[72px] text-slate-300 block mb-4">shopping_bag</span>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Keranjang Anda Kosong</h2>
          <p className="text-sm text-slate-500 mb-8">Pilih sepatu favorit Anda di katalog GutShoes terlebih dahulu.</p>
          <Link 
            to="/browse"
            className="inline-flex items-center gap-2 bg-secondary text-white font-bold px-8 py-3.5 rounded-xl hover:bg-secondary/90 transition-all text-sm"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            Lihat Katalog Sepatu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-[64px] pb-16 min-h-screen bg-slate-50">
      {/* 15-Minute Hold Timer Banner */}
      <div className="bg-amber-500 text-slate-950 font-bold py-3 px-4 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between text-xs md:text-sm">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg animate-bounce">timer</span>
            <span>INVENTORY LOCK: Stok sepatu Anda dikunci selama 15 menit agar tidak diambil pembeli lain!</span>
          </div>
          <div className="bg-slate-950 text-amber-400 font-extrabold px-3 py-1 rounded-md tracking-wider text-sm">
            {formatTimer(timeLeft)}
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form Details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 1. Address Selector */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-secondary text-2xl">location_on</span>
                <h2 className="text-lg font-bold text-slate-900">Alamat Pengiriman (Indonesia)</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Depan</label>
                  <input 
                    type="text" 
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20 focus:border-secondary" 
                    placeholder="Budi" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Belakang</label>
                  <input 
                    type="text" 
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20 focus:border-secondary" 
                    placeholder="Santoso" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Lengkap</label>
                  <input 
                    type="text" 
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20 focus:border-secondary" 
                    placeholder="Jl. Jendral Sudirman No. 45, RT 02 / RW 05" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Provinsi</label>
                  <select
                    name="province"
                    value={formData.province}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20"
                  >
                    <option value="DKI Jakarta">DKI Jakarta</option>
                    <option value="Jawa Barat">Jawa Barat</option>
                    <option value="Jawa Tengah">Jawa Tengah</option>
                    <option value="Jawa Timur">Jawa Timur</option>
                    <option value="Banten">Banten</option>
                  </select>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kota / Kabupaten</label>
                  <input 
                    type="text" 
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20" 
                    placeholder="Jakarta Selatan" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan</label>
                  <input 
                    type="text" 
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20" 
                    placeholder="Kebayoran Baru" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kode Pos</label>
                  <input 
                    type="text" 
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-secondary/20" 
                    placeholder="12190" 
                  />
                </div>
              </div>
            </section>

            {/* 2. Courier Selection & Service Tiers */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-secondary text-2xl">local_shipping</span>
                <h2 className="text-lg font-bold text-slate-900">Metode Pengiriman & Kurir</h2>
              </div>
              
              {loadingRates ? (
                <div className="text-center py-8">
                  <span className="material-symbols-outlined text-secondary animate-spin text-2xl">progress_activity</span>
                  <p className="text-xs text-slate-500 mt-2">Menghitung kalkulasi ongkir...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {courierOptions.map((rate, idx) => {
                    const isSelected = selectedCourier === rate.courier && selectedService === rate.service;
                    return (
                      <div 
                        key={idx}
                        onClick={() => handleRateSelect(rate.courier, rate.service, rate.cost)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                          isSelected ? 'border-secondary bg-secondary/5' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input 
                            type="radio" 
                            checked={isSelected}
                            onChange={() => {}}
                            className="text-secondary focus:ring-secondary"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{rate.name}</span>
                              <span className="text-[10px] font-extrabold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                                {rate.tag}
                              </span>
                            </div>
                            <span className="text-xs text-slate-500">Estimasi Tiba: {rate.etd}</span>
                          </div>
                        </div>
                        <span className="font-extrabold text-sm text-secondary">{formatIDR(rate.cost)}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Shipping Insurance Checkbox */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={includeInsurance}
                    onChange={(e) => setIncludeInsurance(e.target.checked)}
                    className="rounded text-secondary focus:ring-secondary w-4 h-4"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800">Proteksi Asuransi Pengiriman (0.2%)</span>
                    <p className="text-[10px] text-slate-400">Garansi ganti rugi 100% jika terjadi kehilangan di jalan.</p>
                  </div>
                </label>
                <span className="text-xs font-bold text-slate-700">{formatIDR(insuranceCost)}</span>
              </div>
            </section>

            {/* 3. Pakasir Payment Channels */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-3 border-b border-slate-100">
                <span className="material-symbols-outlined text-secondary text-2xl">account_balance_wallet</span>
                <h2 className="text-lg font-bold text-slate-900">Pembayaran Online (Pakasir.com)</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { id: 'qris', name: 'QRIS All Payment', sub: 'GoPay, ShopeePay, Dana, BCA Mobile' },
                  { id: 'va_bca', name: 'Virtual Account BCA', sub: 'Transfer Otomatis 24 Jam' },
                  { id: 'ewallet', name: 'E-Wallet Instant', sub: 'Ovo / Dana Direct Debit' },
                ].map((ch) => (
                  <div
                    key={ch.id}
                    onClick={() => setPaymentChannel(ch.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentChannel === ch.id ? 'border-secondary bg-secondary/5' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-slate-900">{ch.name}</span>
                      <input 
                        type="radio" 
                        checked={paymentChannel === ch.id} 
                        onChange={() => {}} 
                        className="text-secondary focus:ring-secondary"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500">{ch.sub}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Rincian Pesanan & Voucher */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-base text-slate-900 mb-4 pb-3 border-b border-slate-100">Rincian Sepatu ({cart.length})</h3>

              <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const img = item.media && item.media[0] ? item.media[0].file_url : 'https://placehold.co/600';
                  return (
                    <div key={item.id} className="flex gap-3 items-center">
                      <img className="w-14 h-14 object-contain rounded-lg bg-slate-50 p-1 border border-slate-100" src={img} alt={item.name} />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 truncate">{item.name}</h4>
                        <p className="text-[10px] text-slate-500">Size: {item.size} EU | {item.condition}</p>
                        <p className="font-bold text-xs text-secondary mt-0.5">{formatIDR(item.base_price)}</p>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Voucher Code Form */}
              <div className="mb-6 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 mb-2">Punya Kode Voucher?</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: WELCOME10"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold uppercase focus:ring-2 focus:ring-secondary/20"
                  />
                  <button 
                    type="button"
                    onClick={handleApplyVoucher}
                    disabled={validatingVoucher}
                    className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-slate-800"
                  >
                    {validatingVoucher ? 'Cek...' : 'Pakai'}
                  </button>
                </div>
                {appliedVoucher && (
                  <p className="text-xs font-bold text-emerald-600 mt-2 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    Voucher {appliedVoucher.code} terpasang! Diskon {formatIDR(voucherDiscount)}
                  </p>
                )}
                {voucherError && (
                  <p className="text-xs font-bold text-red-500 mt-2">{voucherError}</p>
                )}
              </div>

              {/* Subtotal Calculation */}
              <div className="space-y-2 text-xs text-slate-600 pt-4 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Subtotal Produk</span>
                  <span className="font-bold text-slate-900">{formatIDR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ongkos Kirim ({selectedCourier} {selectedService})</span>
                  <span className="font-bold text-slate-900">{formatIDR(shippingCost)}</span>
                </div>
                {includeInsurance && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Asuransi Pengiriman</span>
                    <span>{formatIDR(insuranceCost)}</span>
                  </div>
                )}
                {voucherDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Potongan Voucher</span>
                    <span>-{formatIDR(voucherDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
                  <span>Total Bayar</span>
                  <span className="text-secondary text-xl">{formatIDR(grandTotal)}</span>
                </div>
              </div>

              {errorMessage && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-200">
                  {errorMessage}
                </div>
              )}

              {/* Submit Order Button */}
              <button 
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="w-full mt-6 bg-secondary text-white font-bold text-sm py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-secondary/90 active:scale-95 transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                    MEMPROSES PESANAN...
                  </>
                ) : (
                  <>
                    BAYAR SEKARANG VIA PAKASIR
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
