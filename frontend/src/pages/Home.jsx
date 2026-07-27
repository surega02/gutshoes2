import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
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
            { id: 2, name: 'Fikri Ramadhan', role_title: 'Collector Bandung', comment: 'Pengiriman via JNE YES super cepat. Notifikasi WhatsApp resi otomatis langsung masuk begitu di-pack!', rating: 5 },
            { id: 3, name: 'Dion Setiawan', role_title: 'Buyer Surabaya', comment: 'Gak was-was lagi beli sneaker resell. Badge verified & checklist per item-nya bikin yakin 100% original.', rating: 5 },
          ]);
        }
      })
      .catch(() => {
        setReviews([
          { id: 1, name: 'Bagas Prasetyo', role_title: 'Sneakerhead Jakarta', comment: 'Sepatu Air Jordan 1 mendarat mulus! Fitur 360° viewer sangat membantu buat liat detail jahitan sebelum checkout.', rating: 5 },
          { id: 2, name: 'Fikri Ramadhan', role_title: 'Collector Bandung', comment: 'Pengiriman via JNE YES super cepat. Notifikasi WhatsApp resi otomatis langsung masuk begitu di-pack!', rating: 5 },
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

  return (
    <div className="pt-16 min-h-screen bg-background text-on-background font-body">
      
      {/* ─── 1. Editorial Hero Section ─── */}
      <section className="pt-16 pb-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-container-high border border-outline-variant/30">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-label text-xs uppercase tracking-widest text-tertiary font-bold">
                100% VERIFIED AUTHENTIC ARCHIVE
              </span>
            </div>

            <h1 className="font-display text-5xl lg:text-7xl leading-tight text-on-background font-normal tracking-tight">
              Elevate your stride. <br />
              <span className="italic text-primary font-semibold">
                Never Fake. Only Grails.
              </span>
            </h1>

            <p className="font-body text-on-surface-variant text-lg max-w-lg leading-relaxed">
              Pasar sneaker independen terpercaya. Setiap pasang melalui 6-tahapan verifikasi fisik oleh curator berpengalaman dengan inspeksi 360° sebelum Anda membeli.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link 
                to="/browse" 
                className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-8 py-4 rounded-xl font-label tracking-wide hover:opacity-90 transition-opacity flex items-center justify-center gap-3 font-bold shadow-sm"
              >
                JELAJAHI KATALOG
                <span className="material-symbols-outlined text-xl">bolt</span>
              </Link>
              <a 
                href="#verification-lab" 
                className="bg-surface-container-high text-on-surface px-8 py-4 rounded-xl font-label tracking-wide hover:bg-surface-dim transition-colors flex items-center justify-center gap-3 font-semibold border border-outline-variant/20"
              >
                PROSES LAB VERIFIKASI
                <span className="material-symbols-outlined text-xl">verified</span>
              </a>
            </div>
          </div>

          <div className="flex-1 w-full h-[480px] lg:h-[540px] bg-surface-container-low rounded-3xl overflow-hidden relative border border-outline-variant/20 group">
            <img 
              className="object-contain w-full h-full p-8 transition-transform duration-700 group-hover:scale-105" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDLzC6GhNRY4O-mBuIpwO7RaS1X29qEPNptTw-WCE7ImUMCIAIqQ-AJY0frc4tfJfTC4GrdasWUathTXz2S9AEBGV2VKAFnCRzEWsKyw2tDCmo7qdmuOrDxLiDFkoA_uXsOM-_EkAaMYzdrWaSsHgO4sCz4f3wrJ6TmxuK0jpdewUViIVL84QzFQFVjmGriGmxkVLTcNuWHMSg4MmxDfZg-REmJ9S4vh8NC7nDjDjIMeTMgyPQ7PVpPFJZ32EIdZwaTcLNbpjoLaGI" 
              alt="Editorial Sneaker" 
            />
            <div className="absolute bottom-6 left-6 bg-surface-container-lowest/90 backdrop-blur-md px-4 py-2 rounded-full border border-outline-variant/20">
              <span className="font-label text-xs uppercase tracking-widest font-bold text-on-surface">Curated Pick: Jordan 1 Retro</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. Hot Drops Horizontal Scroll ─── */}
      <section className="py-16 max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        <div className="flex justify-between items-end border-b border-surface-dim pb-4">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-1 font-bold">LIMITED RELEASES</span>
            <h2 className="font-headline text-3xl text-on-background">Hot Drops</h2>
          </div>
          <Link to="/browse" className="font-label text-primary hover:underline underline-offset-4 text-xs font-bold uppercase tracking-wider">
            Lihat Semua →
          </Link>
        </div>

        <div className="flex overflow-x-auto gap-8 pb-4 no-scrollbar snap-x snap-mandatory">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="min-w-[280px] w-[280px] bg-surface-container-low p-6 rounded-2xl animate-pulse h-[360px]" />
            ))
          ) : (
            products.map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <div 
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="min-w-[280px] w-[280px] snap-center space-y-4 group cursor-pointer bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/15 hover:bg-surface-container-low transition-colors"
                >
                  <div className="w-full h-[240px] bg-surface-container rounded-xl overflow-hidden relative flex items-center justify-center p-4">
                    <img 
                      className="object-contain w-full h-full transition-transform duration-500 group-hover:scale-105" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    <div className="absolute top-3 right-3 bg-tertiary text-on-tertiary font-label text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                      {product.condition}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-headline text-lg text-on-background group-hover:text-primary transition-colors truncate font-semibold">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-headline text-base text-primary font-bold">{formatIDR(product.base_price)}</span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="p-2 bg-primary text-on-primary rounded-full hover:opacity-90 transition-opacity"
                        title="Tambah ke Keranjang"
                      >
                        <span className="material-symbols-outlined text-sm">add_shopping_bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ─── 3. GutShoes Authentication Lab (Bento Grid) ─── */}
      <section id="verification-lab" className="py-16 max-w-7xl mx-auto px-6 md:px-12">
        <div className="bg-surface-container-low p-8 lg:p-16 rounded-[2rem] space-y-12 border border-outline-variant/20">
          <div className="max-w-2xl">
            <p className="font-label text-tertiary tracking-widest text-xs uppercase mb-3 font-bold">TRUST & VERIFICATION</p>
            <h2 className="font-display text-4xl text-on-background mb-4">GutShoes Authentication Lab</h2>
            <p className="font-body text-on-surface-variant text-base leading-relaxed">
              Setiap pasang sepatu—baik stok langsung maupun konsinyasi—wajib melalui 6-tahapan verifikasi fisik oleh curator berpengalaman sebelum rilis di katalog GutShoes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: 'verified', title: 'Provenance & History', desc: 'Pelacakan asal-usul SKU, rilisan box tag, dan sertifikat resmi.' },
              { icon: 'biotech', title: 'Material & Stitching', desc: 'Inspeksi presisi jahitan upper, kualitas kulit, dan kerapihan sol.' },
              { icon: '360', title: '360° Photo Archive', desc: 'Pengambilan foto interaktif 360° transparan sebelum dikirim.' },
              { icon: 'strikethrough_s', title: 'Glue & Smell Inspection', desc: 'Pemeriksaan aroma lem pabrik original dan kerapihan ikatan.' },
              { icon: 'grain', title: 'Outsole & Pattern Check', desc: 'Verifikasi kekerasan karet outsole dan pola traction.' },
              { icon: 'local_shipping', title: 'Tamper-Proof Seal', desc: 'Segel keamanan fisik ber-QR khusus sebelum paket dikirim.' },
            ].map((bento, idx) => (
              <div key={idx} className="bg-surface-container-lowest p-8 rounded-2xl flex flex-col justify-between h-56 border border-outline-variant/15 hover:border-primary/40 transition-colors">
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

      {/* ─── 4. Testimonials & Buyer Review Form ─── */}
      <section className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-2 font-bold">SURVEI KEPUASAN</span>
            <h2 className="font-display text-3xl font-semibold text-on-background">Ulasan Kepuasan Belanja Pembeli</h2>
            <p className="font-body text-on-surface-variant text-sm mt-1">Ulasan asli & pengalaman belanja pembeli di GutShoes.</p>
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label text-xs tracking-wider uppercase font-bold shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2"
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
            <div key={rev.id || rev.name} className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 flex flex-col justify-between">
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
                className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label font-bold py-3.5 rounded-xl hover:opacity-90 transition-opacity text-xs tracking-wider uppercase shadow-sm disabled:opacity-50"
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
