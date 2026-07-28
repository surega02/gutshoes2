import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  // VIP Membership Modal state
  const [showVipModal, setShowVipModal] = useState(false);
  const [vipForm, setVipForm] = useState({ name: '', email: '', phone: '', preferred_brand: 'Air Jordan' });
  const [vipSuccessMsg, setVipSuccessMsg] = useState('');

  // Review Form Modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    role_title: 'Private Collector',
    rating: 5,
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');

  // Fetch products
  useEffect(() => {
    setLoading(true);
    fetch(`${apiUrl}/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Error loading products:', err))
      .finally(() => setLoading(false));
  }, [apiUrl]);

  // Fetch reviews
  const loadReviews = () => {
    fetch(`${apiUrl}/reviews`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setReviews(data);
        } else {
          setReviews([
            { id: 1, name: 'Raden Mas Haryo', role_title: 'Private Collector · Jakarta', comment: 'Layanan kelas dunia. Air Jordan 1 High Travis Scott mendarat dengan segel NFC vault & inspeksi 360° yang sangat presisi.', rating: 5 },
            { id: 2, name: 'Vito Alexander', role_title: 'Curator & Enthusiast · Surabaya', comment: 'Notifikasi Telegram Bot instan dan pengiriman kurir berasuransi 100% aman. Pengalaman e-commerce sneaker paling eksklusif.', rating: 5 },
            { id: 3, name: 'Jonathan Sterling', role_title: 'VIP Member · Bali', comment: 'Fitur 15-minute hold lock sangat membantu mengamankan sepatu 1-of-1 favorit saya tanpa khawatir disalip pembeli lain.', rating: 5 },
          ]);
        }
      })
      .catch(() => {
        setReviews([
          { id: 1, name: 'Raden Mas Haryo', role_title: 'Private Collector · Jakarta', comment: 'Layanan kelas dunia. Air Jordan 1 High Travis Scott mendarat dengan segel NFC vault & inspeksi 360° yang sangat presisi.', rating: 5 },
          { id: 2, name: 'Vito Alexander', role_title: 'Curator & Enthusiast · Surabaya', comment: 'Notifikasi Telegram Bot instan dan pengiriman kurir berasuransi 100% aman. Pengalaman e-commerce sneaker paling eksklusif.', rating: 5 },
          { id: 3, name: 'Jonathan Sterling', role_title: 'VIP Member · Bali', comment: 'Fitur 15-minute hold lock sangat membantu mengamankan sepatu 1-of-1 favorit saya tanpa khawatir disalip pembeli lain.', rating: 5 },
        ]);
      });
  };

  useEffect(() => {
    loadReviews();
  }, [apiUrl]);

  const handleVipSubmit = (e) => {
    e.preventDefault();
    if (!vipForm.name || !vipForm.email) return;
    setVipSuccessMsg(`Selamat ${vipForm.name}! Keanggotaan GutShoes Private Vault Access Anda telah diaktifkan.`);
    setVipForm({ name: '', email: '', phone: '', preferred_brand: 'Air Jordan' });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.comment) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`${apiUrl}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm),
      });

      if (res.ok) {
        setReviewSuccessMsg('Terima kasih! Ulasan kepuasan belanja Anda telah diterbitkan.');
        setReviewForm({ name: '', role_title: 'Private Collector', rating: 5, comment: '' });
        setShowReviewModal(false);
        loadReviews();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background transition-colors duration-300 font-body">
      
      {/* ─── 1. HIGH-END LIQUID GLASS HERO ─── */}
      <section className="relative pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
        
        {/* Liquid Ambient Orbs */}
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-amber-500/15 via-blue-600/15 to-purple-600/15 blur-3xl rounded-full dark:opacity-40" />

        <div className="relative z-10 flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          
          {/* Liquid Glass Badge */}
          <div className="liquid-glass-gold inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full backdrop-blur-xl shadow-sm transition-transform hover:scale-105">
            <span className="material-symbols-outlined text-amber-500 text-sm">verified_user</span>
            <span className="font-label text-xs font-bold tracking-widest uppercase text-amber-600 dark:text-amber-400">
              GUTSHOES PRIVATE VAULT & CURATION
            </span>
          </div>

          {/* Luxury Serific Headline */}
          <h1 className="font-headline text-5xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight font-medium text-balance">
            Where rarity meets <br />
            <span className="italic font-normal bg-gradient-to-r from-amber-500 via-amber-300 to-amber-600 bg-clip-text text-transparent">
              liquid perfection.
            </span>
          </h1>

          {/* Sophisticated Subtitle */}
          <p className="font-body text-on-surface-variant text-base md:text-xl max-w-2xl leading-relaxed text-balance">
            Arsip sneaker independen paling eksklusif di Indonesia. Setiap sepasang kurasi langka dikunci dengan inspeksi fisik 6-tahap dan sertifikat garansi terverifikasi.
          </p>

          {/* Liquid Glass Command Palette */}
          <div className="w-full max-w-2xl pt-2">
            <form 
              onSubmit={handleSearchSubmit} 
              className="liquid-glass rounded-2xl p-2 shadow-2xl flex items-center gap-3 transition-all border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-2xl text-on-surface-variant ml-2">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Jordan 1 High, Travis Scott, Off-White, atau Size (misal: 42 EU)..."
                className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/60 outline-none font-medium"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-container text-on-primary font-label text-xs font-bold px-6 py-3 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                <span>Jelajahi Vault</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </form>
          </div>

          {/* Brand Value Counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 w-full max-w-3xl border-t border-outline-variant/20 mt-6">
            <div className="liquid-glass p-4 rounded-2xl">
              <span className="block font-headline text-2xl md:text-3xl font-bold text-amber-500">100%</span>
              <span className="font-label text-xs text-on-surface-variant">Authentic Physical Inspection</span>
            </div>
            <div className="liquid-glass p-4 rounded-2xl">
              <span className="block font-headline text-2xl md:text-3xl font-bold text-primary">360°</span>
              <span className="font-label text-xs text-on-surface-variant">Museum-Grade Studio Archive</span>
            </div>
            <div className="liquid-glass p-4 rounded-2xl">
              <span className="block font-headline text-2xl md:text-3xl font-bold text-amber-500">15-Min</span>
              <span className="font-label text-xs text-on-surface-variant">Inventory Reservation Hold</span>
            </div>
            <div className="liquid-glass p-4 rounded-2xl">
              <span className="block font-headline text-2xl md:text-3xl font-bold text-emerald-500">NFC Vault</span>
              <span className="font-label text-xs text-on-surface-variant">Tamper-Proof Digital Seal</span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── 2. PREMIUM BRAND VALUES & STORYTELLING ─── */}
      <section className="py-20 border-y border-outline-variant/20 bg-surface-container-low/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            
            {/* Story Image Frame */}
            <div className="relative rounded-3xl overflow-hidden liquid-glass border border-outline-variant/30 aspect-[4/3] group shadow-xl">
              <img 
                src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=80" 
                alt="Craftsmanship & Curation" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent flex items-end p-8">
                <div>
                  <span className="font-label text-amber-500 text-xs font-bold uppercase tracking-widest">PHILOSOPHY OF CURATION</span>
                  <h3 className="font-headline text-2xl text-on-background font-bold mt-1">Tanpa Kompromi pada Keaslian Fisik.</h3>
                </div>
              </div>
            </div>

            {/* Story Text */}
            <div className="space-y-6">
              <span className="font-label text-xs uppercase tracking-widest text-amber-500 font-bold block">OUR HERITAGE</span>
              <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold leading-snug">
                Satu-satunya Vault tempat karya seni sepatu langka diperlakukan secara terhormat.
              </h2>
              <p className="font-body text-on-surface-variant text-base leading-relaxed">
                Di GutShoes, kami tidak memandang sepatu sekadar sebagai komoditas. Setiap seri edisi terbatas—mulai dari Air Jordan 1 OG hingga kolaborasi legendaris—adalah bagian dari sejarah budaya urban yang harus diverifikasi secara cermat.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-amber-500 text-2xl">workspace_premium</span>
                  <span className="font-label text-xs font-bold text-on-surface">Curated Inventory Only</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-2xl">local_shipping</span>
                  <span className="font-label text-xs font-bold text-on-surface">Insured Concierge Shipping</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 3. HIGH-END PRODUCT SHOWCASE ─── */}
      <section className="py-24 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4 border-b border-outline-variant/20 pb-4">
          <div>
            <span className="font-label text-amber-500 tracking-widest text-xs uppercase block mb-1 font-bold">THE PRIVATE COLLECTION</span>
            <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold">Katalog Vault Pilihan</h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {[
              { id: 'all', label: '🏆 Semua Rilisan' },
              { id: 'bnib', label: '✨ Deadstock / BNIB' },
              { id: 'vnds', label: '👟 Pre-owned / VNDS' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl font-label text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'liquid-glass text-on-surface hover:bg-surface-container'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="liquid-glass p-6 rounded-2xl animate-pulse h-[380px]" />
            ))
          ) : (
            products.slice(0, 8).map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <article
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="liquid-glass liquid-glass-card rounded-2xl overflow-hidden flex flex-col h-full border border-outline-variant/30 cursor-pointer group"
                >
                  {/* Image Frame */}
                  <div className="relative aspect-square p-6 bg-surface-container/50 flex items-center justify-center overflow-hidden">
                    <img 
                      className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    
                    <div className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface px-2.5 py-1 rounded-full text-[10px] font-label font-bold uppercase tracking-wider border border-outline-variant/20">
                      {product.condition}
                    </div>

                    <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-label font-bold flex items-center gap-1 shadow-xs">
                      <span className="material-symbols-outlined text-[12px]">verified</span>
                      VERIFIED
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-label text-[11px] uppercase tracking-wider text-amber-500 font-bold">{product.brand}</span>
                        <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Size {product.size} EU
                        </span>
                      </div>

                      <h3 className="font-headline text-base text-on-background group-hover:text-primary transition-colors font-semibold truncate mb-2">
                        {product.name}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                      <div>
                        <span className="font-label text-[10px] uppercase text-on-surface-variant block">Harga Fix</span>
                        <p className="font-headline text-base text-primary font-bold">{formatIDR(product.base_price)}</p>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="w-10 h-10 bg-primary hover:bg-primary-container text-on-primary rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition-all"
                        title="Tambah ke Keranjang"
                      >
                        <span className="material-symbols-outlined text-lg">shopping_bag</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* ─── 4. EXCLUSIVE VIP MEMBERSHIP CTA ─── */}
      <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="liquid-glass-gold p-8 md:p-16 rounded-[2.5rem] relative overflow-hidden shadow-2xl border border-amber-500/30">
          
          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-500 text-xs font-bold tracking-widest uppercase">
              👑 EXCLUSIVE MEMBERSHIP PASS
            </div>
            
            <h2 className="font-headline text-4xl md:text-5xl text-on-background font-semibold leading-tight">
              Akses Langsung ke Private Vault & Rilisan Sepatu Langka.
            </h2>
            
            <p className="font-body text-on-surface-variant text-base leading-relaxed">
              Bergabunglah dengan anggota VIP GutShoes untuk mendapatkan notifikasi *private drop*, bebas komisi titip jual konsinyasi, serta konsultasi langsung bersama kurator senior kami.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => setShowVipModal(true)}
                className="bg-amber-500 hover:bg-amber-400 text-black px-8 py-4 rounded-xl font-label text-xs font-bold uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">vpn_key</span>
                Daftar VIP Membership Pass
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ─── 5. BUYER REVIEWS & SATISFACTION FORM ─── */}
      <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="font-label text-amber-500 tracking-widest text-xs uppercase block mb-2 font-bold font-label">ULASAN PELANGGAN VVIP</span>
            <h2 className="font-headline text-3xl md:text-4xl font-semibold text-on-background">Pengalaman Pembeli & Kolektor</h2>
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="bg-primary hover:bg-primary-container text-on-primary px-6 py-3 rounded-xl font-label text-xs tracking-wider uppercase font-bold shadow-xs active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">rate_review</span>
            + Tulis Ulasan Kepuasan
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id || rev.name} className="liquid-glass p-6 rounded-2xl border border-outline-variant/20 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex gap-1 text-amber-500 mb-3">
                  {[...Array(rev.rating || 5)].map((_, r) => (
                    <span key={r} className="material-symbols-outlined text-base">star</span>
                  ))}
                </div>
                <p className="font-body text-on-surface-variant text-xs leading-relaxed mb-6">"{rev.comment}"</p>
              </div>
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between">
                <div>
                  <h4 className="font-headline text-sm text-on-background font-bold">{rev.name}</h4>
                  <span className="font-label text-[10px] text-on-surface-variant">{rev.role_title}</span>
                </div>
                <span className="material-symbols-outlined text-amber-500 text-base">verified</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── VIP MEMBERSHIP MODAL ─── */}
      {showVipModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="liquid-glass-gold max-w-lg w-full rounded-3xl p-8 relative shadow-2xl border border-amber-500/40">
            <button 
              onClick={() => { setShowVipModal(false); setVipSuccessMsg(''); }}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-amber-500 text-2xl">workspace_premium</span>
              <h3 className="font-headline font-bold text-on-surface text-xl">Daftar Private Vault VIP Access</h3>
            </div>
            <p className="font-body text-xs text-on-surface-variant mb-6">Dapatkan akses eksklusif sebelum sepatu rilisan terbatas rilis publik.</p>

            {vipSuccessMsg ? (
              <div className="p-4 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-xl border border-emerald-500/40 text-center space-y-3">
                <span className="material-symbols-outlined text-3xl">verified</span>
                <p>{vipSuccessMsg}</p>
                <button 
                  onClick={() => setShowVipModal(false)}
                  className="w-full bg-emerald-600 text-white font-label font-bold py-2 rounded-lg text-xs"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleVipSubmit} className="space-y-4 text-xs font-body">
                <div>
                  <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={vipForm.name}
                    onChange={(e) => setVipForm({...vipForm, name: e.target.value})}
                    placeholder="Contoh: Raden Mas Haryo"
                    required
                    className="w-full bg-surface-container-low/80 border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Email Pribadi</label>
                  <input 
                    type="email" 
                    value={vipForm.email}
                    onChange={(e) => setVipForm({...vipForm, email: e.target.value})}
                    placeholder="nama@domain.com"
                    required
                    className="w-full bg-surface-container-low/80 border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Brand Sepatu Favorit</label>
                  <select
                    value={vipForm.preferred_brand}
                    onChange={(e) => setVipForm({...vipForm, preferred_brand: e.target.value})}
                    className="w-full bg-surface-container-low/80 border border-outline-variant/30 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-500"
                  >
                    <option value="Air Jordan">Air Jordan High / Low</option>
                    <option value="Nike Dunk">Nike Dunk Series</option>
                    <option value="Yeezy">Yeezy / Adidas Originals</option>
                    <option value="Travis Scott">Travis Scott Collaborations</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-label font-bold py-3.5 rounded-xl transition-all text-xs tracking-wider uppercase shadow-md active:scale-95"
                >
                  AKTIFKAN MEMBERSHIP PASS VIP
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Review */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="liquid-glass max-w-lg w-full rounded-3xl p-6 relative shadow-2xl border border-outline-variant/30">
            <button 
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-2xl">rate_review</span>
              <h3 className="font-headline font-bold text-on-surface text-lg">Form Ulasan Kepuasan Belanja</h3>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-body">
              <div>
                <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Nama Lengkap Anda</label>
                <input 
                  type="text" 
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({...reviewForm, name: e.target.value})}
                  placeholder="Contoh: Andi Pratama"
                  required
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-2.5 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Kota / Status Pembeli</label>
                <input 
                  type="text" 
                  value={reviewForm.role_title}
                  onChange={(e) => setReviewForm({...reviewForm, role_title: e.target.value})}
                  placeholder="Contoh: Private Collector Jakarta"
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-2.5 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Ulasan</label>
                <textarea 
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  placeholder="Ceritakan pengalaman Anda berbelanja sneaker di GutShoes..."
                  required
                  rows={4}
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <button 
                type="submit"
                disabled={submittingReview}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label font-bold py-3 rounded-xl transition-all text-xs tracking-wider uppercase"
              >
                {submittingReview ? 'Mengirim Ulasan...' : 'KIRIM ULASAN'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
