import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto">
      {/* Scrolling Marquee Banner */}
      <div className="bg-secondary py-3 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8 text-white font-label-sm text-[11px] tracking-[0.15em] uppercase font-bold">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="flex items-center gap-8">
              <span>Global Shipping Now Available</span>
              <span className="text-white/40">•</span>
              <span>Authenticity Guaranteed</span>
              <span className="text-white/40">•</span>
              <span>24/7 Curator Support</span>
              <span className="text-white/40">•</span>
              <span>Shop the Latest Drops</span>
              <span className="text-white/40">•</span>
              <span>Sell With Confidence</span>
              <span className="text-white/40">•</span>
              <span>Free Authentication on All Orders</span>
              <span className="text-white/40 mr-8">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="bg-surface/60 backdrop-blur-lg border-t border-white/20">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="md:col-span-1">
              <Link to="/" className="font-display-lg text-[28px] font-extrabold text-secondary block mb-3">
                GutShoes
              </Link>
              <p className="text-[13px] text-on-surface-variant leading-relaxed font-body-md">
                © {new Date().getFullYear()} GutShoes. High-Velocity Authenticity. The premier global destination for high-value limited goods.
              </p>
            </div>

            {/* Explore Column */}
            <div>
              <h4 className="font-headline-md text-sm font-bold text-on-surface mb-4">Explore</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Drops', to: '/browse' },
                  { label: 'Market', to: '/browse' },
                  { label: 'Authenticity', to: '#' },
                  { label: 'Careers', to: '#' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-sm text-on-surface-variant hover:text-secondary transition-colors font-body-md">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support Column */}
            <div>
              <h4 className="font-headline-md text-sm font-bold text-on-surface mb-4">Support</h4>
              <ul className="space-y-2.5">
                {['Privacy Policy', 'Terms of Service', 'Shipping', 'Returns'].map((label) => (
                  <li key={label}>
                    <a href="#" className="text-sm text-on-surface-variant hover:text-secondary transition-colors font-body-md">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social / Join Column */}
            <div>
              <h4 className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-[0.2em] font-bold mb-4">
                Join the Collective
              </h4>
              <div className="flex gap-3">
                <a href="#" className="w-10 h-10 rounded-full bg-white/60 border border-white/40 hover:bg-secondary hover:text-white hover:border-secondary flex items-center justify-center transition-all text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">language</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/60 border border-white/40 hover:bg-secondary hover:text-white hover:border-secondary flex items-center justify-center transition-all text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">alternate_email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
