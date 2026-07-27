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
        setSelectedSize(data.size);
        setAddedToCart(false);

        // Fetch similar items from the same brand
        fetch(`${apiUrl}/products?brand=${data.brand}`)
          .then((res) => res.json())
          .then((list) => {
            const items = Array.isArray(list) ? list : [];
            setSimilar(items.filter((item) => item.id !== data.id).slice(0, 4));
          });
      })
      .catch((err) => console.error(err));
  }, [id, apiUrl]);

  const handleAddToCart = () => {
    addToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (!product) {
    return (
      <div className="pt-[64px] min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <span className="material-symbols-outlined text-[56px] text-secondary animate-spin">progress_activity</span>
          <p className="mt-4 font-semibold text-on-surface text-sm">Loading sneaker details...</p>
        </div>
      </div>
    );
  }

  // Ensure the product's actual size is always included in the grid
  const allSizes = availableSizes.includes(product.size) 
    ? availableSizes 
    : [...availableSizes, product.size].sort((a, b) => parseFloat(a) - parseFloat(b));

  return (
    <main className="pt-[64px] pb-16 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          
          {/* ─── Left: Product Image & 360 Viewer ─── */}
          <div className="lg:col-span-7 flex flex-col gap-6 animate-fade-in-up">
            <ThreeSixtyViewer media={product.media} />
          </div>

          {/* ─── Right: Details ─── */}
          <div className="lg:col-span-5 flex flex-col gap-5 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            {/* Category Breadcrumb */}
            <div>
              <span className="font-label-sm text-secondary uppercase tracking-[0.2em] text-[11px] font-bold">
                {product.brand} / {product.category || 'Retro'}
              </span>
              <h1 className="font-display-lg text-[28px] md:text-[36px] font-extrabold text-on-surface mt-1 leading-tight">
                {product.name}
              </h1>
              {/* Price Section */}
              <div className="flex items-end gap-3 mt-4">
                <p className="font-headline-md text-[28px] font-extrabold text-secondary">{formatIDR(product.base_price)}</p>
                <p className="text-[12px] text-on-surface-variant line-through font-body-md mb-1.5">
                  {formatIDR(parseFloat(product.base_price) * 1.18)}
                </p>
                <span className="bg-tertiary/10 text-tertiary font-label-sm text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Save 15%
                </span>
              </div>
            </div>

            {/* Verification Badge */}
            {product.verification && (
              <div 
                onClick={() => setShowVerificationDetails(true)}
                className="glass-panel-strong p-4 rounded-xl flex items-start gap-3 border-l-4 border-tertiary hover:shadow-md transition-all cursor-pointer group"
              >
                <span className="material-symbols-outlined text-tertiary mt-0.5 text-[22px]" style={{fontVariationSettings: "'FILL' 1"}}>verified</span>
                <div className="flex-1">
                  <span className="font-bold text-on-surface text-sm">Authenticated Quality</span>
                  <p className="text-on-surface-variant text-[12px] mt-0.5 leading-relaxed">
                    Condition: <span className="text-tertiary font-bold uppercase">{product.condition}</span>. 100% verified by GutShoes specialists.
                  </p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity text-[18px]">chevron_right</span>
              </div>
            )}

            {/* Size Selector */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="font-headline-md text-sm font-bold text-on-surface">Select Size (ID)</label>
                <span className="font-label-sm text-[11px] text-secondary border-b border-secondary/30 cursor-pointer hover:border-secondary transition-all font-bold">Size Guide</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {allSizes.map((size) => {
                  const isAvailable = size === product.size;
                  const isSelected = selectedSize === size;
                  return (
                    <button 
                      key={size}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      className={`h-11 rounded-lg flex items-center justify-center font-label-sm text-[12px] font-bold transition-all border ${
                        isSelected 
                          ? 'bg-secondary text-white shadow-md border-secondary ring-2 ring-secondary/20' 
                          : isAvailable 
                            ? 'bg-white/70 text-on-surface border-outline-variant/30 hover:border-secondary/50 cursor-pointer'
                            : 'bg-white/30 text-on-surface/30 border-outline-variant/10 cursor-not-allowed'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add to Cart */}
            <button 
              onClick={handleAddToCart}
              className={`w-full font-headline-md text-[15px] py-4 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 font-bold cursor-pointer ${
                addedToCart 
                  ? 'bg-tertiary text-white glow-button' 
                  : 'bg-secondary text-white glow-button hover:scale-[1.01]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{addedToCart ? 'check_circle' : 'shopping_bag'}</span>
              {addedToCart ? 'ADDED TO CART!' : 'ADD TO CART'}
            </button>

            {/* Favorite & Share Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button className="glass-panel-strong py-3 rounded-xl font-headline-md text-sm font-bold text-on-surface hover:bg-white/70 transition-all flex items-center justify-center gap-2 cursor-pointer border border-outline-variant/20">
                <span className="material-symbols-outlined text-[20px]">favorite</span>
                Favorite
              </button>
              <button className="glass-panel-strong py-3 rounded-xl font-headline-md text-sm font-bold text-on-surface hover:bg-white/70 transition-all flex items-center justify-center gap-2 cursor-pointer border border-outline-variant/20">
                <span className="material-symbols-outlined text-[20px]">share</span>
                Share
              </button>
            </div>

            {/* Product Details */}
            <div className="pt-5 border-t border-on-surface/5">
              <h3 className="font-headline-md text-sm font-bold text-on-surface mb-3">Product Details</h3>
              <ul className="space-y-2 text-on-surface-variant text-sm font-body-md leading-relaxed">
                {product.description ? (
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-0.5">•</span>
                    {product.description}
                  </li>
                ) : (
                  <>
                    <li className="flex items-start gap-2"><span className="text-secondary mt-0.5">•</span> Premium full-grain leather upper</li>
                    <li className="flex items-start gap-2"><span className="text-secondary mt-0.5">•</span> Encapsulated Air-Sole unit in the heel</li>
                    <li className="flex items-start gap-2"><span className="text-secondary mt-0.5">•</span> Solid rubber outsole with deep flex grooves</li>
                    <li className="flex items-start gap-2"><span className="text-secondary mt-0.5">•</span> Style: {product.sku || '555088-101'}</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* ─── Verification Audit Modal ─── */}
        {showVerificationDetails && product.verification && (
          <div className="fixed inset-0 bg-on-surface/30 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setShowVerificationDetails(false)}>
            <div className="glass-panel-strong w-full max-w-lg rounded-2xl shadow-2xl p-6 relative text-on-surface" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={() => setShowVerificationDetails(false)}
                className="absolute top-4 right-4 text-on-surface-variant hover:text-secondary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
              
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-tertiary text-[28px]" style={{fontVariationSettings: "'FILL' 1"}}>verified</span>
                <h2 className="font-display-lg text-lg font-extrabold text-tertiary">Verification Audit Log</h2>
              </div>
              
              <div className="space-y-4 mb-6">
                <p className="text-sm font-bold">Checklist Status:</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(product.verification.checklist_json).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2 bg-white/50 p-3 rounded-lg border border-white/30">
                      <span className={`material-symbols-outlined text-[16px] font-bold ${val ? 'text-tertiary' : 'text-error'}`} style={{fontVariationSettings: "'FILL' 1"}}>
                        {val ? 'check_circle' : 'cancel'}
                      </span>
                      <span className="text-[12px] font-bold capitalize font-label-sm">{key}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/50 p-4 rounded-xl border border-white/30 mb-4">
                <span className="text-[11px] text-on-surface-variant font-bold font-label-sm">Notes from Curator:</span>
                <p className="text-sm mt-1 leading-relaxed">{product.verification.notes || 'Passed retail specification comparison checks.'}</p>
              </div>

              <div className="text-[11px] font-label-sm text-on-surface-variant flex justify-between">
                <span>Verifier ID: {product.verification.verified_by}</span>
                <span>{new Date(product.verification.verified_at).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* ─── Similar Items ─── */}
        {similar.length > 0 && (
          <section className="mt-16 pt-12 border-t border-on-surface/5">
            <div className="flex justify-between items-end mb-8">
              <div>
                <span className="font-label-sm text-secondary uppercase tracking-[0.2em] block mb-1 text-[11px] font-bold">Recommended</span>
                <h2 className="font-display-lg text-[28px] text-on-surface font-extrabold">Similar Items</h2>
              </div>
              <button onClick={() => navigate('/browse')} className="text-secondary font-headline-md text-sm font-bold flex items-center gap-2 group">
                View All <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
              {similar.map((item) => {
                const mainPhoto = item.media && item.media[0] ? item.media[0].file_url : 'https://placehold.co/600';
                return (
                  <div 
                    key={item.id} 
                    className="glass-panel p-4 rounded-2xl group card-hover cursor-pointer flex flex-col animate-fade-in-up"
                    onClick={() => navigate(`/product/${item.id}`)}
                  >
                    <div className="relative aspect-square rounded-xl bg-white/50 mb-4 overflow-hidden flex items-center justify-center p-4">
                      <img className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" src={mainPhoto} alt={item.name} />
                    </div>
                    <h3 className="font-bold text-sm mt-3 truncate group-hover:text-secondary transition-colors">{item.name}</h3>
                    <p className="font-headline-md text-secondary font-extrabold mt-1">{formatIDR(item.base_price)}</p>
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
