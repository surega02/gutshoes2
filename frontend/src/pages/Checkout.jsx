import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Checkout() {
  const { cart, clearCart, user, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  // Form input states
  const [formData, setFormData] = useState({
    name: user ? user.name : '',
    phone: '',
    address: '',
    province_id: '31', // DKI Jakarta default
    city_id: '3171', // Jakarta Selatan default
    district_id: '3171010',
    postal_code: '12110',
    courier: 'JNE',
    courier_service: 'REG',
    insurance: true,
    payment_channel: 'qris',
    voucher_code: '',
  });

  // Shipping & Voucher calculation states
  const [shippingRates, setShippingRates] = useState([]);
  const [shippingCost, setShippingCost] = useState(25000);
  const [insuranceCost, setInsuranceCost] = useState(0);
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherError, setVoucherError] = useState('');
  const [voucherSuccess, setVoucherSuccess] = useState('');
  const [validatingVoucher, setValidatingVoucher] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // 15-Minute Countdown Timer
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate Cart Subtotal
  const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.base_price || 0), 0);

  // Calculate Insurance (0.2% subtotal)
  useEffect(() => {
    if (formData.insurance) {
      setInsuranceCost(Math.round(subtotal * 0.002));
    } else {
      setInsuranceCost(0);
    }
  }, [formData.insurance, subtotal]);

  // Fetch Shipping Rates
  useEffect(() => {
    if (cart.length === 0) return;

    fetch(`${apiUrl}/checkout/rates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin_city_id: '3171',
        destination_city_id: formData.city_id,
        weight: cart.length * 1000,
        courier: formData.courier,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.rates && Array.isArray(data.rates)) {
          setShippingRates(data.rates);
          const matched = data.rates.find((r) => r.service === formData.courier_service) || data.rates[0];
          if (matched) {
            setShippingCost(matched.cost);
            setFormData((prev) => ({ ...prev, courier_service: matched.service }));
          }
        }
      })
      .catch(console.error);
  }, [formData.city_id, formData.courier, cart.length, apiUrl]);

  // Handle Voucher Code Validation
  const handleValidateVoucher = async () => {
    if (!formData.voucher_code.trim()) return;

    setValidatingVoucher(true);
    setVoucherError('');
    setVoucherSuccess('');

    try {
      const res = await fetch(`${apiUrl}/vouchers/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: formData.voucher_code,
          subtotal: subtotal,
        }),
      });

      const data = await res.json();

      if (res.ok && data.valid) {
        setVoucherDiscount(data.discount_amount);
        setVoucherSuccess(`Voucher Berhasil! Diskon ${formatIDR(data.discount_amount)}`);
      } else {
        setVoucherError(data.message || 'Kode voucher tidak valid.');
        setVoucherDiscount(0);
      }
    } catch (err) {
      setVoucherError('Gagal memvalidasi voucher.');
    } finally {
      setValidatingVoucher(false);
    }
  };

  // Grand Total Calculation
  const totalCost = Math.max(0, subtotal + shippingCost + insuranceCost - voucherDiscount);

  // Handle Order Placement
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setPlacingOrder(true);
    try {
      const payload = {
        name: formData.name,
        shipping_name: formData.name,
        phone: formData.phone,
        address: formData.address,
        shipping_address: formData.address,
        shipping_city: formData.city_id,
        shipping_postal_code: formData.postal_code,
        province_id: formData.province_id,
        city_id: formData.city_id,
        district_id: formData.district_id,
        postal_code: formData.postal_code,
        courier: formData.courier,
        courier_service: formData.courier_service,
        shipping_cost: shippingCost,
        include_insurance: formData.insurance,
        shipping_insurance: formData.insurance,
        payment_channel: formData.payment_channel,
        voucher_code: formData.voucher_code,
        items: cart.map((item) => ({ id: item.id, product_id: item.id })),
      };

      const res = await fetch(`${apiUrl}/checkout/place`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.order) {
        clearCart();
        navigate(`/checkout/success?order_id=${data.order.id}`);
      } else {
        alert(data.message || 'Gagal memproses pesanan.');
      }
    } catch (err) {
      alert('Terjadi kesalahan koneksi.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="pt-24 pb-32 min-h-screen bg-background flex flex-col items-center justify-center text-center px-6">
        <span className="material-symbols-outlined text-6xl text-on-surface-variant mb-4">shopping_bag</span>
        <h1 className="font-headline text-3xl text-on-surface mb-2 font-semibold">Keranjang Belanja Anda Kosong</h1>
        <p className="font-body text-on-surface-variant text-sm max-w-md mb-8">
          Belum ada sepatu langka yang ditambahkan. Jelajahi vault kami sekarang!
        </p>
        <button
          onClick={() => navigate('/browse')}
          className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-8 py-3.5 rounded-xl font-label text-xs uppercase tracking-wider font-bold shadow-sm hover:opacity-90"
        >
          Jelajahi Katalog Sepatu
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-6 pt-24 pb-32 bg-background text-on-background font-body">
      
      {/* Header & 15-Min Timer Pill */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-surface-dim pb-6">
        <div>
          <h1 className="font-headline text-4xl lg:text-5xl font-semibold tracking-tight text-on-surface mb-2">Secure Checkout</h1>
          <p className="font-body text-on-surface-variant max-w-lg text-sm leading-relaxed">
            Tinjau pilihan sepatu langka Anda dan masukkan alamat pengiriman untuk penguncian stok 15 menit.
          </p>
        </div>

        <div className="bg-surface-container-high px-4 py-2 rounded-full inline-flex items-center gap-2 w-fit self-start md:self-auto border border-outline-variant/20">
          <span className="material-symbols-outlined text-tertiary text-sm">timer</span>
          <span className="font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium">Stok Terkunci:</span>
          <span className="font-label font-bold text-tertiary text-sm">{formatTimer(timeLeft)}</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        
        {/* Left Column: Coordinates, Logistics & Payment */}
        <div className="lg:col-span-7 flex flex-col gap-10">
          
          {/* Step 1: Shipping Coordinates */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 border border-outline-variant/20 shadow-sm space-y-6">
            <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3 border-b border-surface-container pb-4 font-semibold">
              <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-sm font-label font-bold text-primary">1</span>
              Alamat Pengiriman (Shipping Coordinates)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">Nama Penerima</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">No. WhatsApp / HP</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Contoh: 081234567890"
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">Alamat Lengkap</label>
              <textarea
                required
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Jl. Senopati No. 45, RT 02/RW 03, Kebayoran Baru..."
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl p-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">Kota / Kabupaten</label>
                <select
                  value={formData.city_id}
                  onChange={(e) => setFormData({ ...formData, city_id: e.target.value })}
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface font-bold outline-none cursor-pointer"
                >
                  <option value="3171">Jakarta Selatan (3171)</option>
                  <option value="3173">Jakarta Barat (3173)</option>
                  <option value="3174">Jakarta Utara (3174)</option>
                  <option value="3273">Kota Bandung (3273)</option>
                  <option value="3578">Kota Surabaya (3578)</option>
                </select>
              </div>

              <div>
                <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">Kode Pos</label>
                <input
                  type="text"
                  required
                  value={formData.postal_code}
                  onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                  placeholder="12110"
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Logistics & Protection */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 border border-outline-variant/20 shadow-sm space-y-6">
            <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3 border-b border-surface-container pb-4 font-semibold">
              <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-sm font-label font-bold text-primary">2</span>
              Ekspedisi & Asuransi Pengiriman
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {['JNE', 'SiCepat', 'J&T'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFormData({ ...formData, courier: c })}
                  className={`py-3 rounded-xl font-label text-xs font-bold border transition-colors ${
                    formData.courier === c
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface-container-low text-on-surface border-outline-variant/30 hover:bg-surface-container-high'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {shippingRates.length > 0 && (
              <div>
                <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-2">Pilih Layanan Kurir:</label>
                <div className="space-y-2">
                  {shippingRates.map((rate) => (
                    <label
                      key={rate.service}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                        formData.courier_service === rate.service
                          ? 'bg-primary/5 border-primary text-primary font-bold'
                          : 'bg-surface-container-low border-outline-variant/20 text-on-surface'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <input
                          type="radio"
                          name="courier_service"
                          value={rate.service}
                          checked={formData.courier_service === rate.service}
                          onChange={() => {
                            setFormData({ ...formData, courier_service: rate.service });
                            setShippingCost(rate.cost);
                          }}
                        />
                        <span>{rate.service} ({rate.etd})</span>
                      </div>
                      <span className="font-headline text-xs font-bold">{formatIDR(rate.cost)}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Insurance Checkbox */}
            <label className="flex items-start gap-3 p-4 bg-surface-container-low rounded-xl border border-outline-variant/20 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.insurance}
                onChange={(e) => setFormData({ ...formData, insurance: e.target.checked })}
                className="mt-0.5"
              />
              <div className="text-xs">
                <span className="font-label font-bold text-on-surface block">Proteksi Asuransi Pengiriman (+0.2% Total Sepatu)</span>
                <span className="text-on-surface-variant">Menjamin ganti rugi 100% jika terjadi kehilangan/kerusakan fisik saat kurir mengantar.</span>
              </div>
            </label>
          </section>

          {/* Step 3: Payment Method (Pakasir) */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 border border-outline-variant/20 shadow-sm space-y-6">
            <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3 border-b border-surface-container pb-4 font-semibold">
              <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-sm font-label font-bold text-primary">3</span>
              Metode Pembayaran (Pakasir Payment Gateway)
            </h2>

            <div className="space-y-3">
              {[
                { id: 'qris', label: 'QRIS All Payment', desc: 'Scan via GoPay, OVO, ShopeePay, DANA, BCA Mobile' },
                { id: 'va_bca', label: 'Virtual Account BCA', desc: 'Pembayaran otomatis 24/7 via Mobile Banking / ATM' },
                { id: 'ewallet', label: 'E-Wallet Instant', desc: 'Konfirmasi instan ke dompet digital pilihan Anda' },
              ].map((channel) => (
                <label
                  key={channel.id}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                    formData.payment_channel === channel.id
                      ? 'bg-primary/5 border-primary'
                      : 'bg-surface-container-low border-outline-variant/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_channel"
                      value={channel.id}
                      checked={formData.payment_channel === channel.id}
                      onChange={() => setFormData({ ...formData, payment_channel: channel.id })}
                    />
                    <div>
                      <h4 className="font-headline text-sm font-bold text-on-surface">{channel.label}</h4>
                      <p className="font-body text-xs text-on-surface-variant">{channel.desc}</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-primary text-xl">payments</span>
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Order Summary & Place Order CTA */}
        <div className="lg:col-span-5">
          <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 space-y-6 border border-outline-variant/20 shadow-sm sticky top-24">
            <h2 className="font-headline text-2xl text-on-surface font-semibold border-b border-surface-container pb-4">
              Ringkasan Pesanan
            </h2>

            {/* Cart Items List */}
            <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => {
                const img = item.media && item.media[0] ? item.media[0].file_url : 'https://placehold.co/200';
                return (
                  <div key={item.id} className="flex gap-3 items-center">
                    <img className="w-14 h-14 object-contain bg-surface-container rounded-xl p-2" src={img} alt={item.name} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-headline text-xs font-bold text-on-surface truncate">{item.name}</h4>
                      <span className="font-label text-[10px] text-on-surface-variant block">Size {item.size} EU</span>
                      <span className="font-headline text-xs font-bold text-primary">{formatIDR(item.base_price)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Voucher Form */}
            <div className="pt-4 border-t border-surface-container">
              <label className="block font-label text-[10px] uppercase tracking-widest text-secondary font-bold mb-1">Kode Voucher Diskon</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.voucher_code}
                  onChange={(e) => setFormData({ ...formData, voucher_code: e.target.value.toUpperCase() })}
                  placeholder="Contoh: WELCOME10"
                  className="flex-1 bg-surface-container-low border border-outline-variant/30 rounded-xl px-3 py-2 text-xs text-on-surface font-bold uppercase outline-none"
                />
                <button
                  type="button"
                  onClick={handleValidateVoucher}
                  disabled={validatingVoucher}
                  className="bg-surface-container-high text-on-surface font-label text-xs font-bold px-4 py-2 rounded-xl hover:bg-surface-dim transition-colors"
                >
                  {validatingVoucher ? 'Cek...' : 'Klaim'}
                </button>
              </div>
              {voucherSuccess && <p className="text-[11px] text-emerald-600 font-bold mt-1.5">{voucherSuccess}</p>}
              {voucherError && <p className="text-[11px] text-error font-bold mt-1.5">{voucherError}</p>}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2.5 pt-4 border-t border-surface-container text-xs font-body">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal Sepatu</span>
                <span className="font-semibold text-on-surface">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Ongkos Kirim ({formData.courier})</span>
                <span className="font-semibold text-on-surface">{formatIDR(shippingCost)}</span>
              </div>
              {formData.insurance && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>Asuransi (0.2%)</span>
                  <span className="font-semibold text-on-surface">{formatIDR(insuranceCost)}</span>
                </div>
              )}
              {voucherDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Diskon Voucher</span>
                  <span>-{formatIDR(voucherDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-headline font-bold text-on-surface pt-3 border-t border-surface-container">
                <span>Total Pembayaran</span>
                <span className="text-primary text-xl font-bold">{formatIDR(totalCost)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={placingOrder}
              className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label text-xs uppercase tracking-wider font-bold py-4 rounded-xl shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-lg">lock</span>
              {placingOrder ? 'Memproses Pesanan...' : 'BAYAR DENGAN PAKASIR'}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
