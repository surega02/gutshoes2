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
        setProducts(Array.isArray(data) ? data.slice(0, 4) : []);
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
          // Fallback initial reviews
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

      const data = await res.json();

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
    <div className="pt-[72px] min-h-screen">
      {/* ─── 1. Hero Section ─── */}
      <section className="relative overflow-hidden min-h-[680px] flex items-center bg-gradient-to-b from-surface via-surface-bright to-surface">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 w-full py-16 md:py-24 relative z-10">
          <div className="max-w-2xl animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full mb-6 border border-secondary/20 shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-label-sm text-[11px] text-on-surface uppercase tracking-[0.15em] font-bold">
                100% VERIFIED AUTHENTIC MARKETPLACE
              </span>
            </div>

            <h1 className="font-display-lg text-[48px] md:text-[80px] leading-[0.92] text-on-background mb-6 font-extrabold tracking-tight">
              NEVER FAKE. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">
                ONLY GRAILS.
              </span>
            </h1>

            <p className="font-body-lg text-[16px] md:text-[18px] text-on-surface-variant max-w-lg mb-10 leading-relaxed">
              Pasar sneaker independen terpercaya. Setiap pasang melalui 6-tahapan verifikasi fisik oleh curator berpengalaman. Inspeksi 360° interaktif sebelum Anda membeli.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/browse" 
                className="bg-secondary text-on-secondary px-8 py-4 rounded-xl font-headline-md text-[16px] flex items-center justify-center gap-3 shadow-lg hover:bg-secondary-container hover:scale-[1.02] active:scale-95 transition-all font-bold"
              >
                JELAJAHI KATALOG
                <span className="material-symbols-outlined text-[20px]">bolt</span>
              </Link>
              <a 
                href="#verification-trust" 
                className="glass-panel-strong text-on-surface px-8 py-4 rounded-xl font-headline-md text-[16px] flex items-center justify-center gap-3 hover:bg-white/70 active:scale-95 transition-all font-bold border border-secondary/20"
              >
                PROSES VERIFIKASI
                <span className="material-symbols-outlined text-[20px]">verified</span>
              </a>
            </div>
          </div>
        </div>

        <div className="hidden lg:block absolute right-[4%] top-[14%] w-[540px] h-[540px] pointer-events-none animate-float">
          <img 
            className="w-full h-full object-contain drop-shadow-2xl" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDo85Na7Vs-fEEMwcgPOtQ9kRIkPa3dPKUPO_Die2-kQE9mx6UXtYXa7-wo4BSL3XxmTsNnnIi6SIx3Uo5xzZHYBKzArtUMrDsXtub_rW8rJz5_oFjtR3j02Bj4aueQ6C8FbOS579L3TVR5mFPLCgiAXm0XPDQ-Yhh-Jw-HsTzM13kbJyM1AkaIL6NsmxswcfZlxxdC5UfSNtq6mIvm-HOC_VIjh_6SR6L80oU09FKnaeeSkHAIMvBFrYyROhFF9GHDAqLXR4KHvao" 
            alt="Floating Sneaker" 
          />
        </div>
      </section>

      {/* ─── 2. Verification Trust Banner Section ─── */}
      <section id="verification-trust" className="py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-emerald-400 font-label-sm uppercase tracking-[0.25em] text-xs font-bold block mb-3">
              JAMINAN KEASLIAN 100%
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6">
              Bagaimana GutShoes Menjamin Keaslian Setiap Sepatu?
            </h2>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed">
              Setiap sepatu—baik stok sendiri maupun konsinyasi—wajib lolos inspeksi fisik ketat oleh pemilik GutShoes sebelum rilis di katalog.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { icon: 'strikethrough_s', title: 'Stitching Check', desc: 'Presisi jahitan upper & heel' },
              { icon: 'format_paint', title: 'Glue & Smell', desc: 'Aroma & kerapihan lem sol' },
              { icon: 'grain', title: 'Sole & Pattern', desc: 'Pola outsole & kekerasan rubber' },
              { icon: 'verified', title: 'Logo Alignment', desc: 'Posisi swoosh & wings logo' },
              { icon: 'label', title: 'Tag & Box Label', desc: 'Bar code, SKU & size tag' },
              { icon: '360', title: '360° Photo Inspection', desc: 'Foto multi-angle transparan' },
            ].map((step, idx) => (
              <div key={idx} className="bg-slate-800/80 border border-slate-700 p-6 rounded-2xl flex flex-col items-center text-center hover:border-emerald-500/50 transition-all">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-2xl">{step.icon}</span>
                </div>
                <h4 className="font-bold text-sm mb-1">{step.title}</h4>
                <p className="text-xs text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. Trending Brands Bento Grid ─── */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 md:px-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="font-label-sm text-secondary uppercase tracking-[0.2em] block mb-1 text-[11px] font-bold">Kategori Pilihan</span>
            <h2 className="font-display-lg text-[28px] md:text-[36px] text-on-surface font-extrabold">Brand Terpopuler</h2>
          </div>
          <Link to="/browse" className="hidden md:flex items-center gap-2 font-headline-md text-sm text-secondary font-bold hover:underline pb-1">
            Lihat Semua Brand <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'NIKE', sub: 'Air Force 1, Dunk, Blazer', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCamh0ZIyda9OiyErFle3wqNK2XyvLYH7-2JB07KfbTiH9iTZ-MSuc4q8ViNytO8-X7MIOpfuXX-nI-z4zVZG-xN3i3A8GepIiZAtd9Rqe3kQRkc2ZPftYRIot3S3BpiElXrV1Et6TbZxe_KgV05FnVzBXOBzS30Jdw7LxWe04dLmR1RJcSY4K-f8EDSEL2nGoQWlNZbkagFYsenvOyGyw9h-YW8l9pTxqPEA-nYu2rqk9vpXza7cQCr4Ii-LzcyYu-3124ndY1QIs', brand: 'Nike' },
            { name: 'ADIDAS', sub: 'Yeezy, Forum, Samba, Spezial', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCST2d1syskGaGfTdrU9KTl8eOIw9PZX8mHo0xXKCwX3bF_sfjLehSMYdCcsOARy-ud29dys6RMTxlM1RY_-rV_pbXgQyuFzAduxbuVVEvgiKbBPI51VFkm1a_51p-7TnD5Xuf5G3JjJrpXF2xfx8Xfmku9PTDY_dElt4uV7zXjRBe1GGsJC6lbIaopWCWOEkll0vyCROioiMW0rbZ0ENN592MraV2EWe0ylTwmrBiKRlEVStb7QV3ncM7SxueK7l9UpvHAYPwllXA', brand: 'Adidas' },
            { name: 'JORDAN', sub: 'Air Jordan 1, 3, 4 Retro', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpZRuju6vyg9xVYWXEFUCEszyFHzbc0zZruskj8p-Yz9a7HqohcTLCLWEkIrWX-a6hUh2jr9oikgAYFVCX6Ftd2NuVM5ru28825Jef7Kl0BkTac5MP4DS5-0qE460zpN9d7mXJsyTtRviiE1Nqp5YEW6FRsZlT-Rj8HEspL-bZDuOLRUZkcZrWIwbaXD1yfsdG-VIDQbRPgI2HQJWOlqFZrb7s6QmxnsnqrqXw2XE_ijOaGWkJm4dlFPfar9RTAyJmyRunOukajAY', brand: 'Jordan' },
          ].map((item) => (
            <div 
              key={item.name}
              className="glass-panel rounded-2xl overflow-hidden group relative h-[240px] md:h-[320px] cursor-pointer card-hover"
              onClick={() => navigate(`/browse?brand=${item.brand}`)}
            >
              <div 
                className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110" 
                style={{ backgroundImage: `url('${item.img}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/90 via-secondary/30 to-transparent flex flex-col justify-end p-6">
                <span className="font-display-lg text-white font-extrabold text-2xl tracking-tight">{item.name}</span>
                <span className="font-label-sm text-white/80 text-[12px] mt-1">{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 4. Recently Verified Products Grid ─── */}
      <section className="py-16 max-w-[1440px] mx-auto px-4 md:px-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <h2 className="font-display-lg text-[28px] md:text-[36px] text-on-surface font-extrabold">Baru Lolos Verifikasi</h2>
            <p className="font-body-md text-sm text-on-surface-variant mt-1">Diverifikasi fisik & siap dikirim dalam 1x24 jam.</p>
          </div>
          <Link to="/browse" className="text-secondary font-headline-md text-sm font-bold hover:underline flex items-center gap-1">
            Jelajahi Semua Produk <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="glass-panel p-4 rounded-2xl animate-fade-in-up">
                <div className="aspect-square rounded-xl bg-slate-200 animate-pulse mb-4" />
                <div className="h-5 bg-slate-200 animate-pulse mb-2 w-3/4" />
                <div className="h-4 bg-slate-200 animate-pulse w-1/2" />
              </div>
            ))
          ) : (
            products.map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <div 
                  key={product.id} 
                  className="glass-panel p-4 rounded-2xl group card-hover cursor-pointer flex flex-col"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="relative aspect-square rounded-xl bg-slate-50 mb-4 overflow-hidden flex items-center justify-center p-4">
                    <img 
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    
                    <div className="absolute top-3 left-3 bg-emerald-600 text-white px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <span className="material-symbols-outlined text-[14px]">verified</span>
                      <span className="font-label-sm text-[10px] font-bold">VERIFIED</span>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      Size {product.size} EU
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="absolute bottom-3 right-3 w-10 h-10 bg-secondary text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                    </button>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <h3 className="font-headline-md text-[15px] text-on-surface font-bold truncate mb-1">{product.name}</h3>
                    <p className="font-body-md text-[12px] text-on-surface-variant mb-3">{product.brand}</p>
                    
                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
                      <div>
                        <span className="font-label-sm text-[10px] text-slate-400 uppercase tracking-wider block">Harga Fix</span>
                        <p className="font-headline-md text-lg text-secondary font-extrabold">{formatIDR(product.base_price)}</p>
                      </div>
                      <span className="font-label-sm text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {product.condition}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ─── 5. Testimonials & Buyer Review Form ─── */}
      <section id="buyer-reviews" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-secondary uppercase tracking-widest text-xs font-extrabold block mb-2">
                TESTIMONI & SURVEI KEPUASAN
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900">Ulasan Kepuasan Belanja Pembeli</h2>
              <p className="text-slate-600 text-sm mt-1">Ulasan asli & pengalaman belanja pembeli di GutShoes.</p>
            </div>

            <button
              onClick={() => setShowReviewModal(true)}
              className="bg-secondary text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md hover:bg-secondary/90 active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">rate_review</span>
              + Tulis Ulasan Kepuasan Belanja
            </button>
          </div>

          {reviewSuccessMsg && (
            <div className="mb-8 p-4 bg-emerald-50 text-emerald-800 text-sm font-bold rounded-2xl border border-emerald-200 flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">check_circle</span>
              {reviewSuccessMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id || rev.name} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(rev.rating || 5)].map((_, r) => (
                      <span key={r} className="material-symbols-outlined text-[18px]">star</span>
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-6">"{rev.comment}"</p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{rev.name}</h4>
                    <span className="text-xs text-slate-400 font-medium">{rev.role_title}</span>
                  </div>
                  <span className="material-symbols-outlined text-emerald-500 text-base" title="Verified Buyer">verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modal Form Ulasan Kepuasan Belanja */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-6 relative shadow-2xl animate-fade-in-up">
            <button 
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-secondary text-2xl">rate_review</span>
              <h3 className="font-extrabold text-slate-900 text-lg">Form Kepuasan Belanja Pelanggan</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">Bagikan masukan & pengalaman Anda berbelanja sneaker di GutShoes.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Anda</label>
                <input 
                  type="text" 
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({...reviewForm, name: e.target.value})}
                  placeholder="Contoh: Andi Pratama"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kota / Status Pembeli</label>
                <input 
                  type="text" 
                  value={reviewForm.role_title}
                  onChange={(e) => setReviewForm({...reviewForm, role_title: e.target.value})}
                  placeholder="Contoh: Sneakerhead Jakarta / Buyer Bandung"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Rating Kepuasan Belanja</label>
                <div className="flex gap-2 items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewForm({...reviewForm, rating: star})}
                      className={`text-2xl transition-transform hover:scale-110 ${
                        star <= reviewForm.rating ? 'text-amber-400' : 'text-slate-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-slate-600 text-xs">({reviewForm.rating} Bintang)</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Ulasan / Masukan Kepuasan Belanja</label>
                <textarea 
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  placeholder="Ceritakan pengalaman Anda mengenai kecepatan pengiriman, garansi keaslian, atau pelayanan..."
                  required
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <button 
                type="submit"
                disabled={submittingReview}
                className="w-full bg-secondary text-white font-bold py-3.5 rounded-xl hover:bg-secondary/90 active:scale-95 transition-all text-xs shadow-md disabled:opacity-50"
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
