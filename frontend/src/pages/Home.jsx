import React, { useEffect, useState, useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

/* ═══════════════════════════════════════════════════
   GutShoes Landing Page — ui-ux-pro-max Design System
   Style: Modern Dark Cinema + Liquid Glass
   Typography: Cormorant (headline) / Montserrat (body)
   Accent: Gold #A16207 → WCAG 3:1 compliant
   ═══════════════════════════════════════════════════ */

// ── Intersection Observer Hook for Scroll Reveal ──
function useScrollReveal(options = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px', ...options }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
}

// ── Brand Partners Data ──
const BRAND_PARTNERS = [
  'Nike', 'Air Jordan', 'Adidas', 'New Balance', 'Puma',
  'Converse', 'Vans', 'Reebok', 'ASICS', 'Under Armour',
  'Salomon', 'On Running',
];

// ── Trust Pillars Data ──
const TRUST_PILLARS = [
  {
    icon: 'verified_user',
    stat: '100%',
    title: 'Inspeksi Fisik Keaslian',
    desc: 'Setiap sepasang melewati inspeksi fisik 6-tahap oleh autentikator tersertifikasi. Tanpa kompromi.',
  },
  {
    icon: 'view_in_ar',
    stat: '360°',
    title: 'Museum-Grade Archive',
    desc: 'Dokumentasi studio profesional dari setiap sudut, termasuk detail jahitan, lem, dan insole.',
  },
  {
    icon: 'timer',
    stat: '15 Min',
    title: 'Reservation Hold Lock',
    desc: 'Kunci otomatis stok 1-of-1 selama 15 menit saat Anda memulai proses checkout.',
  },
  {
    icon: 'nfc',
    stat: 'NFC Seal',
    title: 'Tamper-Proof Vault Seal',
    desc: 'Segel digital NFC unik disematkan di setiap paket sebagai bukti keaslian yang tidak bisa dipalsukan.',
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

  // VIP Modal
  const [showVipModal, setShowVipModal] = useState(false);
  const [vipForm, setVipForm] = useState({ name: '', email: '', phone: '', preferred_brand: 'Air Jordan' });
  const [vipSuccessMsg, setVipSuccessMsg] = useState('');

  // Review Modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', role_title: 'Private Collector', rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Scroll reveal refs
  const [heroRef, heroVisible] = useScrollReveal();
  const [marqueeRef, marqueeVisible] = useScrollReveal();
  const [storyRef, storyVisible] = useScrollReveal();
  const [collectionRef, collectionVisible] = useScrollReveal();
  const [trustRef, trustVisible] = useScrollReveal();
  const [vipRef, vipVisible] = useScrollReveal();
  const [reviewRef, reviewVisible] = useScrollReveal();
  const [newsletterRef, newsletterVisible] = useScrollReveal();

  // Fetch products
  useEffect(() => {
    setLoading(true);
    fetch(`${apiUrl}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error loading products:', err))
      .finally(() => setLoading(false));
  }, [apiUrl]);

  // Fetch reviews
  const loadReviews = () => {
    const fallback = [
      { id: 1, name: 'Raden Mas Haryo', role_title: 'Private Collector · Jakarta', comment: 'Layanan kelas dunia. Air Jordan 1 High Travis Scott mendarat dengan segel NFC vault & inspeksi 360° yang sangat presisi.', rating: 5 },
      { id: 2, name: 'Vito Alexander', role_title: 'Curator & Enthusiast · Surabaya', comment: 'Notifikasi Telegram Bot instan dan pengiriman kurir berasuransi 100% aman. Pengalaman e-commerce sneaker paling eksklusif.', rating: 5 },
      { id: 3, name: 'Jonathan Sterling', role_title: 'VIP Member · Bali', comment: 'Fitur 15-minute hold lock sangat membantu mengamankan sepatu 1-of-1 favorit saya tanpa khawatir disalip pembeli lain.', rating: 5 },
    ];
    fetch(`${apiUrl}/reviews`)
      .then((res) => res.json())
      .then((data) => setReviews(Array.isArray(data) && data.length > 0 ? data : fallback))
      .catch(() => setReviews(fallback));
  };

  useEffect(() => { loadReviews(); }, [apiUrl]);

  // Handlers
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
  };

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
        setReviewSuccessMsg('Terima kasih! Ulasan Anda telah diterbitkan.');
        setReviewForm({ name: '', role_title: 'Private Collector', rating: 5, comment: '' });
        setShowReviewModal(false);
        loadReviews();
      }
    } catch (err) { console.error(err); }
    finally { setSubmittingReview(false); }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSuccess(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSuccess(false), 5000);
    }
  };

  // Tab filtering
  const filteredProducts = products.filter((p) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'bnib') return p.condition?.toLowerCase().includes('bnib') || p.condition?.toLowerCase().includes('deadstock') || p.condition?.toLowerCase().includes('new');
    if (activeTab === 'vnds') return p.condition?.toLowerCase().includes('vnds') || p.condition?.toLowerCase().includes('pre-owned') || p.condition?.toLowerCase().includes('used');
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-on-background transition-colors duration-300 font-body overflow-x-hidden">

      {/* ═══════════════════════════════════════════════
          SECTION 1 — CINEMATIC HERO
          ═══════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative pt-28 pb-20 md:pt-36 md:pb-28 px-6 md:px-12 max-w-7xl mx-auto"
      >
        {/* Ambient Floating Orbs */}
        <div className="pointer-events-none absolute -top-40 left-1/3 w-[500px] h-[500px] bg-gradient-to-br from-amber-500/10 via-orange-400/8 to-transparent rounded-full blur-3xl animate-float" />
        <div className="pointer-events-none absolute top-20 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-stone-400/8 via-amber-300/6 to-transparent rounded-full blur-3xl animate-float-delayed" />
        <div className="pointer-events-none absolute -bottom-20 left-0 w-[350px] h-[350px] bg-gradient-to-tr from-stone-500/6 to-transparent rounded-full blur-3xl animate-float-slow" />

        <div className={`relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto transition-all duration-700 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

          {/* Liquid Glass Badge */}
          <div className="liquid-glass-gold inline-flex items-center gap-2.5 px-5 py-2 rounded-full shadow-sm mb-8">
            <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
            <span className="font-label text-[11px] font-bold tracking-[0.2em] uppercase text-stone-700 dark:text-stone-300">
              Private Vault & Curation
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-headline text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[1.05] tracking-tight font-semibold mb-6">
            Where rarity meets{' '}
            <br className="hidden sm:block" />
            <span className="text-luxury-gradient italic font-medium">
              liquid perfection.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="font-body text-on-surface-variant text-sm md:text-base max-w-2xl leading-relaxed mb-10 text-balance">
            Arsip sneaker independen paling eksklusif di Indonesia. Setiap sepasang kurasi langka
            dikunci dengan inspeksi fisik 6-tahap dan sertifikat garansi terverifikasi.
          </p>

          {/* Command Palette Search */}
          <div className="w-full max-w-2xl mb-12">
            <form
              onSubmit={handleSearchSubmit}
              className="liquid-glass rounded-2xl p-1.5 md:p-2 shadow-xl flex items-center gap-2 md:gap-3 border border-outline-variant/20"
            >
              <span className="material-symbols-outlined text-xl md:text-2xl text-on-surface-variant ml-3">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Jordan 1 High, Travis Scott, Size 42 EU..."
                className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none font-medium py-2"
              />
              <button
                type="submit"
                className="bg-on-background hover:opacity-90 text-background font-label text-xs font-bold px-5 md:px-7 py-3 rounded-xl transition-all shadow-md active:scale-[0.97] flex items-center gap-2 whitespace-nowrap"
              >
                <span className="hidden sm:inline">Jelajahi Vault</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </form>
          </div>

          {/* Stat Counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 w-full max-w-3xl">
            {[
              { value: '100%', label: 'Authentic Inspection', color: 'text-amber-600 dark:text-amber-400' },
              { value: '360°', label: 'Studio Archive', color: 'text-stone-700 dark:text-stone-300' },
              { value: '15-Min', label: 'Reservation Hold', color: 'text-amber-600 dark:text-amber-400' },
              { value: 'NFC', label: 'Tamper-Proof Seal', color: 'text-emerald-600 dark:text-emerald-400' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className={`liquid-glass p-4 rounded-2xl text-center animate-slide-in-up stagger-${i + 1}`}
              >
                <span className={`block font-headline text-2xl md:text-3xl font-bold ${stat.color}`}>{stat.value}</span>
                <span className="font-label text-[10px] md:text-[11px] text-on-surface-variant tracking-wider uppercase">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 2 — BRAND MARQUEE TICKER
          ═══════════════════════════════════════════════ */}
      <section
        ref={marqueeRef}
        className={`py-6 border-y border-outline-variant/15 bg-surface-container-low/30 overflow-hidden marquee-track transition-all duration-700 ${marqueeVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="animate-marquee flex items-center gap-12 whitespace-nowrap w-max">
          {[...BRAND_PARTNERS, ...BRAND_PARTNERS].map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="font-headline text-xl md:text-2xl font-semibold text-on-surface-variant/30 dark:text-on-surface-variant/20 tracking-wider select-none"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 3 — HERITAGE STORYTELLING
          ═══════════════════════════════════════════════ */}
      <section ref={storyRef} className="py-20 md:py-28">
        <div className={`max-w-7xl mx-auto px-6 md:px-12 transition-all duration-700 ${storyVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Story Image */}
            <div className="relative rounded-3xl overflow-hidden group shadow-2xl">
              <div className="aspect-[4/3] bg-surface-container">
                <img
                  src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=80"
                  alt="GutShoes Craftsmanship & Curation"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 md:p-8">
                <span className="font-label text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-amber-500 font-bold block mb-1">Philosophy of Curation</span>
                <h3 className="font-headline text-xl md:text-2xl text-on-background font-semibold">
                  Tanpa Kompromi pada Keaslian Fisik.
                </h3>
              </div>
            </div>

            {/* Story Text */}
            <div className="space-y-6 lg:space-y-8">
              <span className="font-label text-[11px] uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 font-bold block">Our Heritage</span>
              <h2 className="font-headline text-3xl md:text-4xl lg:text-[2.75rem] text-on-background font-semibold leading-snug">
                Satu-satunya Vault tempat karya seni sepatu langka diperlakukan secara terhormat.
              </h2>
              <p className="font-body text-on-surface-variant text-sm md:text-base leading-relaxed max-w-lg">
                Di GutShoes, kami tidak memandang sepatu sekadar sebagai komoditas. Setiap seri edisi
                terbatas — mulai dari Air Jordan 1 OG hingga kolaborasi legendaris — adalah bagian
                dari sejarah budaya urban yang harus diverifikasi secara cermat.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  { icon: 'workspace_premium', label: 'Curated Inventory Only' },
                  { icon: 'local_shipping', label: 'Insured Concierge Shipping' },
                  { icon: 'shield', label: 'Buyer Protection Guarantee' },
                  { icon: 'support_agent', label: 'Dedicated Personal Shopper' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-xl">{item.icon}</span>
                    <span className="font-label text-xs font-bold text-on-surface">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 4 — PRIVATE COLLECTION SHOWCASE
          ═══════════════════════════════════════════════ */}
      <section ref={collectionRef} className="py-20 md:py-28 bg-surface-container-low/20">
        <div className={`max-w-7xl mx-auto px-6 md:px-12 transition-all duration-700 ${collectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          {/* Section Header */}
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4 pb-6 border-b border-outline-variant/15">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 block mb-2 font-bold">The Private Collection</span>
              <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold">Katalog Vault Pilihan</h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: 'all', icon: 'stars', label: 'Semua Rilisan' },
                { id: 'bnib', icon: 'new_releases', label: 'Deadstock / BNIB' },
                { id: 'vnds', icon: 'recycling', label: 'Pre-owned / VNDS' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl font-label text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-on-background text-background shadow-md'
                      : 'liquid-glass text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="liquid-glass rounded-2xl animate-pulse h-[380px]" />
              ))
            ) : (
              filteredProducts.slice(0, 8).map((product, idx) => {
                const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
                return (
                  <article
                    key={product.id}
                    onClick={() => navigate(`/product/${product.id}`)}
                    className={`liquid-glass liquid-glass-card rounded-2xl overflow-hidden flex flex-col h-full border border-outline-variant/20 cursor-pointer group animate-slide-in-up stagger-${Math.min(idx + 1, 8)}`}
                  >
                    {/* Image */}
                    <div className="relative aspect-square p-5 bg-surface-container/30 flex items-center justify-center overflow-hidden">
                      <img
                        className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500"
                        src={mainPhoto}
                        alt={product.name}
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 bg-surface-container-lowest/85 backdrop-blur-md text-on-surface px-2.5 py-1 rounded-full text-[10px] font-label font-bold uppercase tracking-wider border border-outline-variant/15">
                        {product.condition}
                      </div>
                      <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-label font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                        VERIFIED
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-label text-[10px] uppercase tracking-[0.15em] text-amber-600 dark:text-amber-400 font-bold">{product.brand}</span>
                          <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-bold px-2 py-0.5 rounded-md">
                            Size {product.size} EU
                          </span>
                        </div>
                        <h3 className="font-headline text-base text-on-background group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors font-semibold truncate mb-2">
                          {product.name}
                        </h3>
                      </div>

                      <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between">
                        <div>
                          <span className="font-label text-[9px] uppercase text-on-surface-variant block tracking-wider">Harga Fix</span>
                          <p className="font-headline text-base text-on-background font-bold">{formatIDR(product.base_price)}</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                          className="w-10 h-10 bg-on-background hover:bg-on-surface-variant text-background rounded-xl flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer"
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

          {/* View All CTA */}
          {!loading && products.length > 8 && (
            <div className="text-center mt-10">
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 font-label text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant hover:text-on-background transition-colors border-b border-on-surface-variant/30 hover:border-on-background/50 pb-1"
              >
                Lihat Seluruh Koleksi
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 5 — TRUST PILLARS (4 VALUES)
          ═══════════════════════════════════════════════ */}
      <section ref={trustRef} className="py-20 md:py-28">
        <div className={`max-w-7xl mx-auto px-6 md:px-12 transition-all duration-700 ${trustVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          <div className="text-center mb-14">
            <span className="font-label text-[11px] uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 font-bold block mb-3">Why GutShoes</span>
            <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold">
              Standar Kemewahan Kami
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_PILLARS.map((pillar, i) => (
              <div
                key={pillar.title}
                className={`liquid-glass p-6 md:p-8 rounded-2xl border border-outline-variant/15 text-center group card-hover animate-slide-in-up stagger-${i + 1}`}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-surface-container-high/60 dark:bg-surface-container-high/40 flex items-center justify-center mb-5 group-hover:bg-amber-500/10 transition-colors duration-300">
                  <span className="material-symbols-outlined text-2xl text-amber-600 dark:text-amber-400">{pillar.icon}</span>
                </div>
                <span className="block font-headline text-2xl md:text-3xl font-bold text-on-background mb-2">{pillar.stat}</span>
                <h3 className="font-label text-xs font-bold uppercase tracking-wider text-on-surface mb-3">{pillar.title}</h3>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 6 — VIP MEMBERSHIP CTA
          ═══════════════════════════════════════════════ */}
      <section ref={vipRef} className="py-16 md:py-24">
        <div className={`max-w-7xl mx-auto px-6 md:px-12 transition-all duration-700 ${vipVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="liquid-glass-gold p-8 md:p-16 rounded-[2rem] md:rounded-[2.5rem] relative overflow-hidden shadow-2xl border border-amber-600/20 dark:border-amber-500/15">

            {/* Decorative orb */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-[300px] h-[300px] bg-gradient-to-br from-amber-400/10 to-transparent rounded-full blur-3xl animate-float" />

            <div className="relative z-10 max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-600/10 dark:bg-amber-500/10">
                <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>vpn_key</span>
                <span className="font-label text-[10px] md:text-[11px] font-bold tracking-[0.2em] uppercase text-amber-700 dark:text-amber-300">
                  Exclusive Membership Pass
                </span>
              </div>

              <h2 className="font-headline text-3xl md:text-4xl lg:text-5xl text-on-background font-semibold leading-tight">
                Akses Langsung ke Private Vault & Rilisan Sepatu Langka.
              </h2>

              <p className="font-body text-on-surface-variant text-sm md:text-base leading-relaxed">
                Bergabunglah dengan anggota VIP GutShoes untuk mendapatkan notifikasi private drop,
                bebas komisi titip jual konsinyasi, serta konsultasi langsung bersama kurator senior kami.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  onClick={() => setShowVipModal(true)}
                  className="bg-on-background hover:opacity-90 text-background px-8 py-4 rounded-xl font-label text-xs font-bold uppercase tracking-[0.15em] shadow-lg active:scale-[0.97] transition-all flex items-center justify-center gap-2.5 cursor-pointer animate-pulse-glow"
                >
                  <span className="material-symbols-outlined text-base">vpn_key</span>
                  Daftar VIP Membership Pass
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 7 — BUYER REVIEWS & SATISFACTION
          ═══════════════════════════════════════════════ */}
      <section ref={reviewRef} className="py-20 md:py-28 bg-surface-container-low/20">
        <div className={`max-w-7xl mx-auto px-6 md:px-12 transition-all duration-700 ${reviewVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 block mb-2 font-bold">Ulasan Pelanggan VVIP</span>
              <h2 className="font-headline text-3xl md:text-4xl font-semibold text-on-background">Pengalaman Pembeli & Kolektor</h2>
            </div>

            <button
              onClick={() => setShowReviewModal(true)}
              className="bg-on-background hover:opacity-90 text-background px-6 py-3 rounded-xl font-label text-xs tracking-[0.1em] uppercase font-bold shadow-sm active:scale-[0.97] transition-all flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">rate_review</span>
              Tulis Ulasan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, i) => (
              <div
                key={rev.id || rev.name}
                className={`liquid-glass p-6 rounded-2xl border border-outline-variant/15 flex flex-col justify-between card-hover animate-slide-in-up stagger-${Math.min(i + 1, 3)}`}
              >
                <div>
                  <div className="flex gap-1 text-amber-500 mb-4">
                    {[...Array(rev.rating || 5)].map((_, r) => (
                      <span key={r} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  <p className="font-body text-on-surface-variant text-xs leading-relaxed mb-6">"{rev.comment}"</p>
                </div>
                <div className="pt-4 border-t border-outline-variant/15 flex items-center justify-between">
                  <div>
                    <h4 className="font-headline text-sm text-on-background font-bold">{rev.name}</h4>
                    <span className="font-label text-[10px] text-on-surface-variant">{rev.role_title}</span>
                  </div>
                  <span className="material-symbols-outlined text-amber-500 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 8 — NEWSLETTER CTA
          ═══════════════════════════════════════════════ */}
      <section ref={newsletterRef} className="py-20 md:py-28">
        <div className={`max-w-3xl mx-auto px-6 md:px-12 text-center transition-all duration-700 ${newsletterVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          <span className="material-symbols-outlined text-4xl text-amber-600 dark:text-amber-400 mb-4 block">mail</span>
          <h2 className="font-headline text-3xl md:text-4xl text-on-background font-semibold mb-4">
            Jangan Lewatkan Rilisan Terbaru
          </h2>
          <p className="font-body text-on-surface-variant text-sm md:text-base leading-relaxed mb-8 max-w-lg mx-auto">
            Dapatkan notifikasi eksklusif untuk koleksi terbaru, private drop, dan penawaran khusus langsung ke inbox Anda.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Masukkan email Anda..."
              required
              className="flex-1 bg-surface-container-low border border-outline-variant/30 rounded-xl px-5 py-3.5 text-sm text-on-surface font-medium outline-none focus:border-amber-600 dark:focus:border-amber-400 transition-colors"
            />
            <button
              type="submit"
              className="bg-on-background hover:opacity-90 text-background px-8 py-3.5 rounded-xl font-label text-xs font-bold uppercase tracking-[0.15em] shadow-md active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer"
            >
              Berlangganan
            </button>
          </form>

          {newsletterSuccess && (
            <div className="mt-4 inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold animate-fade-in-up">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              Terima kasih! Anda telah berlangganan newsletter kami.
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          VIP MEMBERSHIP MODAL
          ═══════════════════════════════════════════════ */}
      {showVipModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => { setShowVipModal(false); setVipSuccessMsg(''); }}>
          <div
            className="liquid-glass-gold max-w-lg w-full rounded-3xl p-8 relative shadow-2xl border border-amber-600/25 dark:border-amber-500/20 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => { setShowVipModal(false); setVipSuccessMsg(''); }}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded-full cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
              <h3 className="font-headline font-bold text-on-surface text-xl">Private Vault VIP Access</h3>
            </div>
            <p className="font-body text-xs text-on-surface-variant mb-6">Dapatkan akses eksklusif sebelum sepatu rilisan terbatas rilis publik.</p>

            {vipSuccessMsg ? (
              <div className="p-5 bg-emerald-600/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl border border-emerald-600/20 text-center space-y-3">
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <p>{vipSuccessMsg}</p>
                <button
                  onClick={() => setShowVipModal(false)}
                  className="w-full bg-emerald-600 text-white font-label font-bold py-2.5 rounded-lg text-xs cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleVipSubmit} className="space-y-4 text-xs font-body">
                <div>
                  <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Nama Lengkap</label>
                  <input
                    type="text"
                    value={vipForm.name}
                    onChange={(e) => setVipForm({...vipForm, name: e.target.value})}
                    placeholder="Contoh: Raden Mas Haryo"
                    required
                    className="w-full bg-surface-container-low/70 border border-outline-variant/25 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-600 dark:focus:border-amber-400 transition-colors"
                  />
                </div>
                <div>
                  <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Email Pribadi</label>
                  <input
                    type="email"
                    value={vipForm.email}
                    onChange={(e) => setVipForm({...vipForm, email: e.target.value})}
                    placeholder="nama@domain.com"
                    required
                    className="w-full bg-surface-container-low/70 border border-outline-variant/25 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-600 dark:focus:border-amber-400 transition-colors"
                  />
                </div>
                <div>
                  <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Brand Sepatu Favorit</label>
                  <select
                    value={vipForm.preferred_brand}
                    onChange={(e) => setVipForm({...vipForm, preferred_brand: e.target.value})}
                    className="w-full bg-surface-container-low/70 border border-outline-variant/25 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-amber-600 dark:focus:border-amber-400 transition-colors cursor-pointer"
                  >
                    <option value="Air Jordan">Air Jordan High / Low</option>
                    <option value="Nike Dunk">Nike Dunk Series</option>
                    <option value="Yeezy">Yeezy / Adidas Originals</option>
                    <option value="Travis Scott">Travis Scott Collaborations</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full bg-on-background hover:opacity-90 text-background font-label font-bold py-3.5 rounded-xl transition-all text-xs tracking-[0.15em] uppercase shadow-md active:scale-[0.97] cursor-pointer"
                >
                  Aktifkan Membership Pass VIP
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          REVIEW MODAL
          ═══════════════════════════════════════════════ */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setShowReviewModal(false)}>
          <div
            className="liquid-glass max-w-lg w-full rounded-3xl p-6 relative shadow-2xl border border-outline-variant/20 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded-full cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-2xl">rate_review</span>
              <h3 className="font-headline font-bold text-on-surface text-lg">Form Ulasan Kepuasan Belanja</h3>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-body">
              <div>
                <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Nama Lengkap Anda</label>
                <input
                  type="text"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({...reviewForm, name: e.target.value})}
                  placeholder="Contoh: Andi Pratama"
                  required
                  className="w-full bg-surface-container-low border border-outline-variant/25 rounded-lg px-4 py-2.5 text-xs text-on-surface font-medium focus:ring-2 focus:ring-amber-600/20 dark:focus:ring-amber-400/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Kota / Status Pembeli</label>
                <input
                  type="text"
                  value={reviewForm.role_title}
                  onChange={(e) => setReviewForm({...reviewForm, role_title: e.target.value})}
                  placeholder="Contoh: Private Collector Jakarta"
                  className="w-full bg-surface-container-low border border-outline-variant/25 rounded-lg px-4 py-2.5 text-xs text-on-surface font-medium focus:ring-2 focus:ring-amber-600/20 dark:focus:ring-amber-400/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block font-label font-bold text-on-surface mb-1.5 uppercase tracking-[0.15em] text-[10px]">Ulasan</label>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  placeholder="Ceritakan pengalaman Anda berbelanja sneaker di GutShoes..."
                  required
                  rows={4}
                  className="w-full bg-surface-container-low border border-outline-variant/25 rounded-lg p-3 text-xs text-on-surface font-medium focus:ring-2 focus:ring-amber-600/20 dark:focus:ring-amber-400/20 outline-none transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-on-background hover:opacity-90 text-background font-label font-bold py-3 rounded-xl transition-all text-xs tracking-[0.15em] uppercase disabled:opacity-50 cursor-pointer"
              >
                {submittingReview ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
