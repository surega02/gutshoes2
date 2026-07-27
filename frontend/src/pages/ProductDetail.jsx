import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import ThreeSixtyViewer from '../components/ThreeSixtyViewer';
import { formatIDR } from '../utils/currency';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, apiUrl } = useContext(CartContext);
  
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [showVerificationDetails, setShowVerificationDetails] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);

    fetch(`${apiUrl}/products/sizes`)
      .then((res) => res.json())
      .then((data) => setAvailableSizes(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err));

    fetch(`${apiUrl}/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        if (data) {
          setSelectedSize(data.size);

          // Fetch similar products
          fetch(`${apiUrl}/products?brands=${data.brand}`)
            .then((r) => r.json())
            .then((list) => {
              if (Array.isArray(list)) {
                setSimilar(list.filter((item) => item.id !== data.id).slice(0, 4));
              }
            })
            .catch(console.error);
        }
      })
      .catch((err) => console.error(err));
  }, [id, apiUrl]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({ ...product, size: selectedSize || product.size });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  if (!product) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-fade-in-up">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
          <p className="mt-4 font-label text-on-surface text-xs font-bold uppercase tracking-wider">Memuat Detail Sepatu...</p>
        </div>
      </div>
    );
  }

  const allSizes = availableSizes.includes(product.size) 
    ? availableSizes 
    : [...availableSizes, product.size].sort((a, b) => parseFloat(a) - parseFloat(b));

  return (
    <main className="pt-16 pb-28 min-h-screen bg-background text-on-background font-body">
      <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col items-center">
        
        {/* Breadcrumb / Back */}
        <button 
          onClick={() => navigate('/browse')}
          className="self-start flex items-center gap-1 font-label text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary mb-6"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Kembali ke Katalog
        </button>

        {/* 360 Viewer Card */}
        <section className="w-full mb-8 relative">
          <div className="w-full aspect-square md:aspect-video rounded-3xl bg-surface-container-low relative overflow-hidden flex items-center justify-center border border-outline-variant/20 shadow-sm">
            {product.media && product.media.length > 1 ? (
              <ThreeSixtyViewer frames={product.media.map((m) => m.file_url)} />
            ) : (
              <img 
                className="w-4/5 h-4/5 object-contain" 
                src={product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600'} 
                alt={product.name} 
              />
            )}

            {/* 360 Rotation Pill */}
            <div className="absolute bottom-6 bg-surface-container-lowest/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-sm border border-outline-variant/20 text-on-surface">
              <span className="material-symbols-outlined text-xl text-primary">360</span>
              <span className="font-label text-xs uppercase tracking-widest font-bold">Rotasi 360° Interaktif</span>
            </div>
          </div>
        </section>

        {/* Product Details Section */}
        <section className="w-full max-w-2xl flex flex-col gap-6 text-center items-center">
          
          {/* Verified Badge & Condition */}
          <div className="inline-flex items-center gap-1.5 bg-surface-container-high px-4 py-1 rounded-full text-xs font-label uppercase tracking-widest text-on-surface font-bold border border-outline-variant/20">
            <span className="material-symbols-outlined text-sm text-emerald-600">verified</span>
            {product.condition} — 100% Authentic
          </div>

          {/* Title & Brand */}
          <div>
            <span className="font-label text-xs uppercase tracking-widest text-secondary font-bold block mb-1">{product.brand}</span>
            <h1 className="font-display text-4xl md:text-5xl leading-tight text-on-background font-normal">
              {product.name}
            </h1>
          </div>

          {/* Price */}
          <div className="font-headline text-3xl text-primary font-bold">
            {formatIDR(product.base_price)}
          </div>

          {/* Size Selection */}
          <div className="w-full flex flex-col gap-3 mt-4 text-left">
            <div className="flex justify-between items-center px-1">
              <span className="font-label text-xs uppercase tracking-widest text-secondary font-bold">Pilih Ukuran (EU):</span>
              <span className="font-label text-xs text-primary font-bold">Stok Siap Kirim</span>
            </div>
            
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {allSizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-3 rounded-xl font-label text-xs font-bold transition-all border ${
                    selectedSize === sz
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant/30 hover:border-primary/50'
                  }`}
                >
                  {sz} EU
                </button>
              ))}
            </div>
          </div>

          {/* Authenticity Checklist Button */}
          <div className="w-full bg-surface-container-low p-6 rounded-2xl border border-outline-variant/20 text-left mt-2">
            <button
              onClick={() => setShowVerificationDetails(!showVerificationDetails)}
              className="w-full flex items-center justify-between text-on-surface font-headline font-bold text-base"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">biotech</span>
                <span>Checklist Inspeksi Verifikasi Fisik</span>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">
                {showVerificationDetails ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {showVerificationDetails && (
              <div className="mt-4 pt-4 border-t border-outline-variant/20 space-y-2.5 text-xs font-body text-on-surface-variant">
                <div className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span> Jahitan Upper & Heel: Presisi Pabrik</div>
                <div className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span> Kerapihan Lem & Sol: Bebas Cacat</div>
                <div className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span> Label Box & Barcode SKU: Cocok dengan Database</div>
                <div className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald-600 text-sm">check_circle</span> Segel Keamanan Fisik: Berfungsi</div>
              </div>
            )}
          </div>

          {/* Add to Cart CTA */}
          <button
            onClick={handleAddToCart}
            className={`w-full font-label text-xs uppercase tracking-wider font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-4 ${
              addedToCart
                ? 'bg-emerald-600 text-white'
                : 'bg-gradient-to-r from-primary to-primary-container text-on-primary hover:opacity-90'
            }`}
          >
            <span className="material-symbols-outlined text-xl">
              {addedToCart ? 'check_circle' : 'shopping_bag'}
            </span>
            {addedToCart ? 'BERHASIL DITAMBAHKAN KE KERANJANG!' : 'TAMBAHKAN KE KERANJANG BELANJA'}
          </button>
        </section>

        {/* Similar Items */}
        {similar.length > 0 && (
          <section className="w-full mt-20 text-left">
            <h3 className="font-headline text-2xl text-on-background mb-6 border-b border-surface-dim pb-3">
              Sepatu Serupa dari {product.brand}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similar.map((sim) => {
                const img = sim.media && sim.media[0] ? sim.media[0].file_url : 'https://placehold.co/600';
                return (
                  <div
                    key={sim.id}
                    onClick={() => navigate(`/product/${sim.id}`)}
                    className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/20 hover:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    <div className="aspect-square bg-surface-container rounded-xl p-4 flex items-center justify-center mb-3">
                      <img className="object-contain w-full h-full" src={img} alt={sim.name} />
                    </div>
                    <h4 className="font-headline text-sm font-bold text-on-surface truncate">{sim.name}</h4>
                    <p className="font-headline text-xs font-bold text-primary mt-1">{formatIDR(sim.base_price)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
