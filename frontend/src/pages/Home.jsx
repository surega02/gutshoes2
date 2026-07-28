import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('hot');
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  // Review Form Modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    role_title: 'Verified Buyer',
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
            { id: 1, name: 'Bagas Prasetyo', role_title: 'Sneakerhead Jakarta', comment: 'Sepatu Air Jordan 1 mendarat mulus! Fitur 360° viewer sangat membantu buat liat detail jahitan sebelum checkout.', rating: 5 },
            { id: 2, name: 'Fikri Ramadhan', role_title: 'Collector Bandung', comment: 'Pengiriman via JNE YES super cepat. Notifikasi Telegram Bot resi otomatis langsung masuk begitu di-pack!', rating: 5 },
            { id: 3, name: 'Dion Setiawan', role_title: 'Buyer Surabaya', comment: 'Gak was-was lagi beli sneaker resell. Badge verified & checklist per item-nya bikin yakin 100% original.', rating: 5 },
          ]);
        }
      })
      .catch(() => {
        setReviews([
          { id: 1, name: 'Bagas Prasetyo', role_title: 'Sneakerhead Jakarta', comment: 'Sepatu Air Jordan 1 mendarat mulus! Fitur 360° viewer sangat membantu buat liat detail jahitan sebelum checkout.', rating: 5 },
          { id: 2, name: 'Fikri Ramadhan', role_title: 'Collector Bandung', comment: 'Pengiriman via JNE YES super cepat. Notifikasi Telegram Bot resi otomatis langsung masuk begitu di-pack!', rating: 5 },
          { id: 3, name: 'Dion Setiawan', role_title: 'Buyer Surabaya', comment: 'Gak was-was lagi beli sneaker resell. Badge verified & checklist per item-nya bikin yakin 100% original.', rating: 5 },
        ]);
      });
  };

  useEffect(() => {
    loadReviews();
  }, [apiUrl]);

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
        setReviewForm({ name: '', role_title: 'Verified Buyer', rating: 5, comment: '' });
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

  const filterByPill = (keyword) => {
    navigate(`/browse?search=${encodeURIComponent(keyword)}`);
  };

  return (
    <div className="min-h-screen bg-background text-on-background transition-colors duration-300 font-body">
      
      {/* ─── HERO SECTION (21st.dev Style) ─── */}
      <section className="relative pt-28 pb-20 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
        
        {/* Ambient Gradient Glow Orbs */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-r from-blue-600/15 via-indigo-500/15 to-purple-600/15 blur-3xl rounded-full dark:opacity-40" />

        <div className="relative z-10 flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          
          {/* Top Live Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-surface-container-high border border-outline-variant/30 backdrop-blur-md shadow-xs transition-transform hover:scale-105">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-label text-xs font-bold tracking-wider uppercase text-primary">
              ✨ 21st Century Verified Sneaker Vault
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight font-medium text-balance">
            The living archive <br />
            <span className="italic font-normal bg-gradient-to-r from-primary via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              of verified grails.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="font-body text-on-surface-variant text-base md:text-xl max-w-2xl leading-relaxed text-balance">
            10,000+ pasang sneaker kurasi terverifikasi fisik 100% original. Dilengkapi inspeksi 360° interaktif & notifikasi Telegram Bot instan.
          </p>

          {/* Live Search / Command Palette Bar (21st.dev Style) */}
          <div className="w-full max-w-2xl pt-2">
            <form 
              onSubmit={handleSearchSubmit} 
              className="bg-surface-container-lowest border border-outline-variant/30 focus-within:border-primary/60 rounded-2xl p-2 shadow-lg flex items-center gap-3 transition-all"
            >
              <span className="material-symbols-outlined text-2xl text-on-surface-variant ml-2">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Jordan 1, Nike Dunk, Yeezy, atau ukuran sepatu (misal: Size 42)..."
                className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/60 outline-none font-medium"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-container text-on-primary font-label text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-xs active:scale-95"
              >
                Cari Sepatu
              </button>
            </form>

            {/* Quick Search Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs font-label">
              <span className="text-on-surface-variant font-medium mr-1">Trending:</span>
              {[
                'Air Jordan 1',
                'Nike Dunk Low',
                'Yeezy 350',
                'Travis Scott',
                'Size 42 EU',
                'BNIB'
              ].map((pill) => (
                <button
                  key={pill}
                  onClick={() => filterByPill(pill)}
                  className="px-3 py-1 rounded-lg bg-surface-container-high hover:bg-primary/10 hover:text-primary transition-colors text-on-surface font-medium border border-outline-variant/10"
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>

          {/* Key Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 w-full max-w-3xl border-t border-surface-container mt-6">
            <div>
              <span className="block font-headline text-2xl md:text-3xl font-bold text-primary">10,000+</span>
              <span className="font-label text-xs text-on-surface-variant">Sepatu Terverifikasi</span>
            </div>
            <div>
              <span className="block font-headline text-2xl md:text-3xl font-bold text-primary">6-Stage</span>
              <span className="font-label text-xs text-on-surface-variant">Physical Inspection</span>
            </div>
            <div>
              <span className="block font-headline text-2xl md:text-3xl font-bold text-primary">100%</span>
              <span className="font-label text-xs text-on-surface-variant">Garansi Keaslian</span>
            </div>
            <div>
              <span className="block font-headline text-2xl md:text-3xl font-bold text-primary">15-Min</span>
              <span className="font-label text-xs text-on-surface-variant">Hold Inventory Lock</span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── BRAND LOGO TRUST BANNER ─── */}
      <section className="py-8 border-y border-surface-container bg-surface-container-lowest/50">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <p className="text-center font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-6">
            TERVERIFIKASI & DIPERCAYA KOLEKTOR SNEAKER SE-INDONESIA
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-70">
            {['NIKE', 'AIR JORDAN', 'ADIDAS', 'NEW BALANCE', 'ASICS', 'OFF-WHITE'].map((brand) => (
              <span key={brand} className="font-display italic text-lg md:text-xl font-bold tracking-wider text-on-surface hover:text-primary transition-colors cursor-default">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 21st.dev STYLE SHOWCASE GRID / HOT DROPS ─── */}
      <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4 border-b border-surface-container pb-4">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-1 font-bold">LIMITED RELEASES & GRAILS</span>
            <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold">Katalog Rilisan Pilihan</h2>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-transparent">
            {[
              { id: 'hot', label: '🔥 Hot Drops' },
              { id: 'bnib', label: '✨ BNIB / Deadstock' },
              { id: 'vnds', label: '👟 Pre-owned / VNDS' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl font-label text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-container'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <Link
              to="/browse"
              className="px-4 py-2 rounded-xl font-label text-xs font-bold text-primary hover:underline whitespace-nowrap"
            >
              Lihat Semua ({products.length}) →
            </Link>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-surface-container-low p-6 rounded-2xl animate-pulse h-[380px]" />
            ))
          ) : (
            products.slice(0, 8).map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <article
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group bg-surface-container-lowest rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300 flex flex-col h-full border border-outline-variant/20 shadow-sm cursor-pointer"
                >
                  {/* Image Frame */}
                  <div className="relative aspect-square p-6 bg-surface-container flex items-center justify-center overflow-hidden">
                    <img 
                      className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    
                    {/* Condition Badge */}
                    <div className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface px-2.5 py-1 rounded-full text-[10px] font-label font-bold uppercase tracking-wider border border-outline-variant/20">
                      {product.condition}
                    </div>

                    {/* Verified Badge */}
                    <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-label font-bold flex items-center gap-1 shadow-xs">
                      <span className="material-symbols-outlined text-[12px]">verified</span>
                      VERIFIED
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold">{product.brand}</span>
                        <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Size {product.size} EU
                        </span>
                      </div>

                      <h3 className="font-headline text-base text-on-background group-hover:text-primary transition-colors font-semibold truncate mb-2">
                        {product.name}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-surface-container flex items-center justify-between">
                      <div>
                        <span className="font-label text-[10px] uppercase text-on-surface-variant block">Harga Fix</span>
                        <p className="font-headline text-base text-primary font-bold">{formatIDR(product.base_price)}</p>
                      </div>

                      {/* Icon-Only Add to Cart Button */}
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

      {/* ─── BENTO GRID: GUTSHOES AUTHENTICATION LAB ─── */}
      <section id="verification-lab" className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="bg-surface-container-low p-8 lg:p-16 rounded-[2.5rem] space-y-12 border border-outline-variant/20">
          <div className="max-w-2xl">
            <span className="font-label text-tertiary tracking-widest text-xs uppercase mb-2 font-bold block">LAB INSPEKSI PHYSICAL</span>
            <h2 className="font-display text-3xl md:text-4xl text-on-background mb-4 font-semibold">GutShoes Authentication Lab</h2>
            <p className="font-body text-on-surface-variant text-base leading-relaxed">
              Setiap pasang sepatu wajib melalui 6-tahapan verifikasi fisik oleh curator berpengalaman sebelum rilis di katalog GutShoes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: 'verified', title: '1. Provenance & History', desc: 'Pelacakan asal-usul SKU, rilisan box tag, dan sertifikat resmi.' },
              { icon: 'biotech', title: '2. Material & Stitching', desc: 'Inspeksi presisi jahitan upper, kualitas kulit, dan kerapihan sol.' },
              { icon: '360', title: '3. 360° Photo Inspection', desc: 'Pengambilan foto interaktif 360° transparan sebelum dikirim.' },
              { icon: 'strikethrough_s', title: '4. Glue & Smell Inspection', desc: 'Pemeriksaan aroma lem pabrik original dan kerapihan ikatan.' },
              { icon: 'grain', title: '5. Outsole & Pattern Check', desc: 'Verifikasi kekerasan karet outsole dan pola traction.' },
              { icon: 'local_shipping', title: '6. Tamper-Proof NFC Seal', desc: 'Segel keamanan fisik ber-NFC khusus sebelum paket dikirim.' },
            ].map((bento, idx) => (
              <div key={idx} className="bg-surface-container-lowest p-8 rounded-2xl flex flex-col justify-between h-56 border border-outline-variant/15 hover:border-primary/40 transition-all shadow-xs">
                <span className="material-symbols-outlined text-4xl text-primary">{bento.icon}</span>
                <div>
                  <h3 className="font-headline text-lg text-on-background mb-1 font-bold">{bento.title}</h3>
                  <p className="font-body text-on-surface-variant text-xs leading-relaxed">{bento.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BUYER REVIEWS & SATISFACTION FORM ─── */}
      <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-2 font-bold">SURVEI KEPUASAN BELANJA</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-on-background">Ulasan Kepuasan Belanja Pembeli</h2>
            <p className="font-body text-on-surface-variant text-sm mt-1">Ulasan asli & pengalaman belanja pembeli di GutShoes.</p>
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="bg-primary hover:bg-primary-container text-on-primary px-6 py-3 rounded-xl font-label text-xs tracking-wider uppercase font-bold shadow-xs active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">rate_review</span>
            + Tulis Ulasan Kepuasan Belanja
          </button>
        </div>

        {reviewSuccessMsg && (
          <div className="mb-8 p-4 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            {reviewSuccessMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id || rev.name} className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex gap-1 text-amber-500 mb-3">
                  {[...Array(rev.rating || 5)].map((_, r) => (
                    <span key={r} className="material-symbols-outlined text-base">star</span>
                  ))}
                </div>
                <p className="font-body text-on-surface-variant text-xs leading-relaxed mb-6">"{rev.comment}"</p>
              </div>
              <div className="pt-4 border-t border-surface-container flex items-center justify-between">
                <div>
                  <h4 className="font-headline text-sm text-on-background font-bold">{rev.name}</h4>
                  <span className="font-label text-[10px] text-on-surface-variant">{rev.role_title}</span>
                </div>
                <span className="material-symbols-outlined text-primary text-base" title="Verified Buyer">verified</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Form Ulasan Kepuasan Belanja */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-on-surface/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest max-w-lg w-full rounded-2xl p-6 relative shadow-2xl border border-outline-variant/30">
            <button 
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-2xl">rate_review</span>
              <h3 className="font-headline font-bold text-on-surface text-lg">Form Kepuasan Belanja Pelanggan</h3>
            </div>
            <p className="font-body text-xs text-on-surface-variant mb-6">Bagikan masukan & pengalaman Anda berbelanja sneaker di GutShoes.</p>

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
                  placeholder="Contoh: Sneakerhead Jakarta / Buyer Bandung"
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-2.5 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Rating Kepuasan Belanja</label>
                <div className="flex gap-2 items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewForm({...reviewForm, rating: star})}
                      className={`text-2xl transition-transform hover:scale-110 ${
                        star <= reviewForm.rating ? 'text-amber-400' : 'text-surface-variant'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-on-surface-variant text-xs">({reviewForm.rating} Bintang)</span>
                </div>
              </div>

              <div>
                <label className="block font-label font-bold text-on-surface mb-1 uppercase tracking-wider text-[10px]">Ulasan / Masukan Kepuasan Belanja</label>
                <textarea 
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  placeholder="Ceritakan pengalaman Anda mengenai kecepatan pengiriman, garansi keaslian, atau pelayanan..."
                  required
                  rows={4}
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg p-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <button 
                type="submit"
                disabled={submittingReview}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label font-bold py-3.5 rounded-xl transition-all text-xs tracking-wider uppercase shadow-xs active:scale-95 disabled:opacity-50"
              >
                {submittingReview ? 'Mengirim Ulasan...' : 'KIRIM ULASAN KEPUASAN BELANJA'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
