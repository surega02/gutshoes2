import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();

  // Hide footer on all pages except the Home page ('/')
  if (location.pathname !== '/') {
    return null;
  }

  return (
    <footer className="mt-auto bg-surface-container-lowest border-t border-surface-container-high">
      {/* Scrolling Marquee Banner */}
      <div className="bg-primary text-on-primary py-3 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8 font-label text-[11px] tracking-widest uppercase font-bold">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="flex items-center gap-8">
              <span>Pengiriman Seluruh Indonesia</span>
              <span className="opacity-40">•</span>
              <span>100% Garansi Keaslian (Original)</span>
              <span className="opacity-40">•</span>
              <span>Inspeksi Fisik 6-Tahap</span>
              <span className="opacity-40">•</span>
              <span>Rilis Sneaker Terpopuler</span>
              <span className="opacity-40">•</span>
              <span>GutShoes Marketplace</span>
              <span className="opacity-40 mr-8">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="bg-surface-container-low text-on-surface">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="md:col-span-1">
              <Link to="/" className="font-headline text-2xl italic font-semibold text-on-surface block mb-3">
                GutShoes
              </Link>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                © {new Date().getFullYear()} GutShoes. Verified Authentic Sneakers. Platform independen jual beli sepatu original pilihan.
              </p>
            </div>

            {/* Explore Column */}
            <div>
              <h4 className="font-label text-xs uppercase tracking-wider text-on-surface font-bold mb-4">Jelajahi</h4>
              <ul className="space-y-2.5 font-body">
                {[
                  { label: 'Beranda', to: '/' },
                  { label: 'Katalog Sepatu', to: '/browse' },
                  { label: 'Proses Verifikasi Lab', to: '/#verification-lab' },
                ].map((item) => (
                  <li key={item.label}>
                    <a href={item.to} className="text-xs text-on-surface-variant hover:text-primary transition-colors font-medium">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support Column */}
            <div>
              <h4 className="font-label text-xs uppercase tracking-wider text-on-surface font-bold mb-4">Bantuan & Syarat</h4>
              <ul className="space-y-2.5 font-body">
                {['Kebijakan Privasi', 'Syarat & Ketentuan', 'Pengiriman Kurir', 'Pengembalian / Refund'].map((label) => (
                  <li key={label}>
                    <a href="#" className="text-xs text-on-surface-variant hover:text-primary transition-colors font-medium">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social / Join Column */}
            <div>
              <h4 className="font-label text-xs uppercase tracking-wider text-on-surface font-bold mb-4">
                Hubungi Kami
              </h4>
              <div className="flex gap-3">
                <a href="#" className="w-9 h-9 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                </a>
                <a href="#" className="w-9 h-9 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors text-on-surface-variant">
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
