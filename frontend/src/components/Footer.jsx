import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();

  // Hide footer on all pages except the Home page ('/')
  if (location.pathname !== '/') {
    return null;
  }

  return (
    <footer className="mt-auto">
      {/* Scrolling Marquee Banner */}
      <div className="bg-secondary py-3 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8 text-white font-label-sm text-[11px] tracking-[0.15em] uppercase font-bold">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="flex items-center gap-8">
              <span>Pengiriman Seluruh Indonesia</span>
              <span className="text-white/40">•</span>
              <span>100% Garansi Keaslian (Original)</span>
              <span className="text-white/40">•</span>
              <span>Inspeksi Fisik 6-Tahap</span>
              <span className="text-white/40">•</span>
              <span>Rilis Sneaker Terpopuler</span>
              <span className="text-white/40">•</span>
              <span>GutShoes Marketplace</span>
              <span className="text-white/40 mr-8">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="md:col-span-1">
              <Link to="/" className="font-extrabold text-2xl text-white block mb-3">
                GutShoes
              </Link>
              <p className="text-xs text-slate-400 leading-relaxed">
                © {new Date().getFullYear()} GutShoes. Verified Authentic Sneakers. Platform independen jual beli sepatu original pilihan.
              </p>
            </div>

            {/* Explore Column */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 mb-4">Jelajahi</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Beranda', to: '/' },
                  { label: 'Katalog Sepatu', to: '/browse' },
                  { label: 'Ulasan Pembeli', to: '/#buyer-reviews' },
                  { label: 'Proses Verifikasi', to: '/#verification-trust' },
                ].map((item) => (
                  <li key={item.label}>
                    <a href={item.to} className="text-xs text-slate-400 hover:text-white transition-colors font-medium">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support Column */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 mb-4">Bantuan & Syarat</h4>
              <ul className="space-y-2.5">
                {['Kebijakan Privasi', 'Syarat & Ketentuan', 'Pengiriman Kurir', 'Pengembalian / Refund'].map((label) => (
                  <li key={label}>
                    <a href="#" className="text-xs text-slate-400 hover:text-white transition-colors font-medium">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social / Join Column */}
            <div>
              <h4 className="font-bold text-xs text-slate-300 uppercase tracking-wider mb-4">
                Hubungi Kami
              </h4>
              <div className="flex gap-3">
                <a href="#" className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 hover:bg-emerald-500 hover:text-slate-950 flex items-center justify-center transition-all text-slate-300">
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                </a>
                <a href="#" className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 hover:bg-emerald-500 hover:text-slate-950 flex items-center justify-center transition-all text-slate-300">
                  <span className="material-symbols-outlined text-[18px]">alternate_email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
