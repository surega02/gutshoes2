import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, apiUrl } = useContext(CartContext);
  const navigate = useNavigate();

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

  return (
    <div className="pt-[72px] min-h-screen">
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden min-h-[680px] flex items-center">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 w-full py-16 md:py-24 relative z-10">
          <div className="max-w-2xl animate-fade-in-up">
            {/* Live Drop Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full mb-6">
              <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse-ring"></span>
              <span className="font-label-sm text-[11px] text-on-surface uppercase tracking-[0.15em] font-bold">
                Live Drop: Nike x Tiffany Air Force 1
              </span>
            </div>

            {/* Title */}
            <h1 className="font-display-lg text-[52px] md:text-[86px] leading-[0.9] text-on-background mb-6 text-glow font-extrabold tracking-tight">
              LEVEL UP YOUR
              <br />
              GRAILS
            </h1>

            {/* Description */}
            <p className="font-body-lg text-[16px] md:text-[18px] text-on-surface-variant max-w-lg mb-10 leading-relaxed">
              Experience the next generation of sneaker commerce. Fast-velocity drops, titanium-grade authenticity, and a global marketplace built for true enthusiasts.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/browse" 
                className="bg-secondary text-on-secondary px-8 py-4 rounded-xl font-headline-md text-[16px] flex items-center justify-center gap-3 glow-button hover:scale-[1.02] active:scale-95 transition-all font-bold"
              >
                SHOP NEW DROPS
                <span className="material-symbols-outlined text-[20px]">bolt</span>
              </Link>
              <Link 
                to="/browse" 
                className="glass-panel-strong text-on-surface px-8 py-4 rounded-xl font-headline-md text-[16px] flex items-center justify-center gap-3 hover:bg-white/70 active:scale-95 transition-all font-bold"
              >
                VIEW MARKET
                <span className="material-symbols-outlined text-[20px]">trending_up</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Sneaker Illustration */}
        <div className="hidden lg:block absolute right-[2%] top-[12%] w-[520px] h-[520px] pointer-events-none animate-float">
          <img 
            className="w-full h-full object-contain drop-shadow-2xl" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDo85Na7Vs-fEEMwcgPOtQ9kRIkPa3dPKUPO_Die2-kQE9mx6UXtYXa7-wo4BSL3XxmTsNnnIi6SIx3Uo5xzZHYBKzArtUMrDsXtub_rW8rJz5_oFjtR3j02Bj4aueQ6C8FbOS579L3TVR5mFPLCgiAXm0XPDQ-Yhh-Jw-HsTzM13kbJyM1AkaIL6NsmxswcfZlxxdC5UfSNtq6mIvm-HOC_VIjh_6SR6L80oU09FKnaeeSkHAIMvBFrYyROhFF9GHDAqLXR4KHvao" 
            alt="Floating Sneaker" 
          />
        </div>

        {/* Background decorative elements */}
        <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-tertiary/5 blur-[100px] pointer-events-none" />
      </section>

      {/* ─── Bento Brands Section ─── */}
      <section className="py-16 max-w-[1440px] mx-auto px-4 md:px-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="font-label-sm text-secondary uppercase tracking-[0.2em] block mb-1 text-[11px] font-bold">Curation</span>
            <h2 className="font-display-lg text-[28px] md:text-[36px] text-on-surface font-extrabold">Trending Brands</h2>
          </div>
          <Link to="/browse" className="hidden md:flex items-center gap-2 font-headline-md text-sm text-secondary font-bold border-b-2 border-secondary/20 hover:border-secondary transition-all pb-1">
            Explore All Brands <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-children">
          {[
            { name: 'NIKE', sub: '98.2k Products Found', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCamh0ZIyda9OiyErFle3wqNK2XyvLYH7-2JB07KfbTiH9iTZ-MSuc4q8ViNytO8-X7MIOpfuXX-nI-z4zVZG-xN3i3A8GepIiZAtd9Rqe3kQRkc2ZPftYRIot3S3BpiElXrV1Et6TbZxe_KgV05FnVzBXOBzS30Jdw7LxWe04dLmR1RJcSY4K-f8EDSEL2nGoQWlNZbkagFYsenvOyGyw9h-YW8l9pTxqPEA-nYu2rqk9vpXza7cQCr4Ii-LzcyYu-3124ndY1QIs', brand: 'Nike' },
            { name: 'ADIDAS', sub: 'Design and running performance', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCST2d1syskGaGfTdrU9KTl8eOIw9PZX8mHo0xXKCwX3bF_sfjLehSMYdCcsOARy-ud29dys6RMTxlM1RY_-rV_pbXgQyuFzAduxbuVVEvgiKbBPI51VFkm1a_51p-7TnD5Xuf5G3JjJrpXF2xfx8Xfmku9PTDY_dElt4uV7zXjRBe1GGsJC6lbIaopWCWOEkll0vyCROioiMW0rbZ0ENN592MraV2EWe0ylTwmrBiKRlEVStb7QV3ncM7SxueK7l9UpvHAYPwllXA', brand: 'Adidas' },
            { name: 'JORDAN', sub: 'High-performance basketball legacy', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpZRuju6vyg9xVYWXEFUCEszyFHzbc0zZruskj8p-Yz9a7HqohcTLCLWEkIrWX-a6hUh2jr9oikgAYFVCX6Ftd2NuVM5ru28825Jef7Kl0BkTac5MP4DS5-0qE460zpN9d7mXJsyTtRviiE1Nqp5YEW6FRsZlT-Rj8HEspL-bZDuOLRUZkcZrWIwbaXD1yfsdG-VIDQbRPgI2HQJWOlqFZrb7s6QmxnsnqrqXw2XE_ijOaGWkJm4dlFPfar9RTAyJmyRunOukajAY', brand: 'Jordan' },
          ].map((item) => (
            <div 
              key={item.name}
              className="glass-panel rounded-2xl overflow-hidden group relative h-[240px] md:h-[320px] cursor-pointer card-hover animate-fade-in-up"
              onClick={() => navigate(`/browse?brand=${item.brand}`)}
            >
              <div 
                className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110" 
                style={{ backgroundImage: `url('${item.img}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/85 via-secondary/20 to-transparent flex flex-col justify-end p-6">
                <span className="font-display-lg text-white font-extrabold text-2xl tracking-tight">{item.name}</span>
                <span className="font-label-sm text-white/70 text-[11px] mt-1">{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Recently Verified Grid ─── */}
      <section className="py-16 max-w-[1440px] mx-auto px-4 md:px-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="font-display-lg text-[28px] md:text-[36px] text-on-surface font-extrabold">Recently Verified</h2>
            <p className="font-body-md text-sm text-on-surface-variant mt-1">Authenticated in-hand by our expert curators within the last hour.</p>
          </div>
          <Link to="/browse" className="text-secondary font-headline-md text-sm font-bold hover:underline flex items-center gap-1">
            Browse All <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
          {loading ? (
            // Skeleton loading cards
            [...Array(4)].map((_, i) => (
              <div key={i} className="glass-panel p-4 rounded-2xl animate-fade-in-up">
                <div className="aspect-square rounded-xl skeleton mb-4" />
                <div className="h-5 skeleton mb-2 w-3/4" />
                <div className="h-4 skeleton w-1/2" />
              </div>
            ))
          ) : (
            products.map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <div 
                  key={product.id} 
                  className="glass-panel p-4 rounded-2xl group card-hover cursor-pointer flex flex-col animate-fade-in-up"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  {/* Image Container */}
                  <div className="relative aspect-square rounded-xl bg-white/50 mb-4 overflow-hidden flex items-center justify-center p-4">
                    <img 
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    {/* Verified Badge */}
                    {product.verification && (
                      <div className="absolute top-3 left-3 bg-tertiary-container/90 text-on-tertiary-container px-3 py-1 rounded-full flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px] font-bold text-[#005b6b]" style={{fontVariationSettings: "'FILL' 1"}}>verified</span>
                        <span className="font-label-sm text-[10px] text-[#005b6b] font-bold">VERIFIED</span>
                      </div>
                    )}
                    {/* Wishlist & Cart Buttons */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <button className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error shadow-md transition-all hover:scale-110">
                        <span className="material-symbols-outlined text-[18px]">favorite</span>
                      </button>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="absolute bottom-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center text-secondary opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg hover:scale-110 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                    </button>
                  </div>
                  
                  {/* Product Info */}
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className="font-headline-md text-[15px] text-on-surface font-bold truncate">{product.name}</h3>
                    </div>
                    <p className="font-body-md text-[12px] text-on-surface-variant mb-2">{product.brand}</p>
                    
                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-on-surface/5">
                      <div>
                        <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider">Lowest Ask</span>
                        <p className="font-headline-md text-lg text-secondary font-extrabold">{formatIDR(product.base_price)}</p>
                      </div>
                      <span className="font-label-sm text-[10px] text-tertiary font-bold uppercase bg-tertiary/10 px-2 py-0.5 rounded-full">
                        {product.condition}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* View Entire Market CTA */}
        <div className="flex justify-center mt-12">
          <Link 
            to="/browse" 
            className="glass-panel-strong px-8 py-3.5 rounded-xl font-headline-md text-[14px] text-secondary font-bold hover:bg-white/70 transition-all border border-secondary/20 hover:border-secondary flex items-center gap-2"
          >
            VIEW ENTIRE MARKET
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
