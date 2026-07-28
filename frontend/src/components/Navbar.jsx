import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { cart, user, logout, theme, toggleTheme } = useContext(CartContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Track scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setDropdownOpen(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { to: '/', label: 'Beranda' },
    { to: '/browse', label: 'Katalog' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-surface-container-lowest/90 backdrop-blur-xl border-b border-surface-dim shadow-sm'
        : 'bg-surface-container-lowest/80 backdrop-blur-md border-b border-surface-container-high'
    }`} style={{ height: '64px' }}>
      <div className="flex justify-between items-center px-6 md:px-12 h-full w-full mx-auto max-w-7xl">
        
        {/* Left: Mobile Toggle & Desktop Brand Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-low"
            aria-label="Toggle Navigation"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* Brand Logo - Noto Serif Italic */}
          <Link to="/" className="font-headline text-2xl italic font-semibold text-on-surface tracking-tight hover:opacity-90 transition-opacity">
            GutShoes
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`font-label text-xs uppercase tracking-widest transition-colors py-1 relative ${
                location.pathname === link.to
                  ? 'text-primary font-bold border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-primary font-medium'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1">
          
          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-low"
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          >
            <span className="material-symbols-outlined text-2xl">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Search Toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-low"
            title="Cari Sepatu"
          >
            <span className="material-symbols-outlined text-2xl">search</span>
          </button>

          {/* Shopping Cart Button */}
          <Link 
            to="/checkout" 
            className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-low relative" 
            title="Keranjang Belanja"
          >
            <span className="material-symbols-outlined text-2xl">shopping_bag</span>
            {cart.length > 0 && (
              <span className="absolute top-1 right-1 bg-tertiary text-on-tertiary font-label text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </Link>

          {/* User Menu Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)} 
              className={`p-2 rounded-full transition-colors flex items-center gap-1.5 ${
                dropdownOpen ? 'bg-surface-container text-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-2xl">person</span>
              {user && <span className="hidden sm:inline font-label text-xs font-bold text-on-surface">{user.name.split(' ')[0]}</span>}
            </button>

            {/* Profile Dropdown */}
            <div className={`absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded-xl shadow-xl p-2 z-50 border border-surface-container-high transition-all origin-top-right ${
              dropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
            }`}>
              {user ? (
                <>
                  <div className="px-3 py-2 border-b border-surface-container-high mb-1">
                    <p className="font-bold text-xs text-on-surface truncate">{user.name}</p>
                    <p className="font-label text-[10px] text-tertiary font-bold uppercase tracking-wider mt-0.5">{user.role}</p>
                  </div>
                  
                  {user.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-label font-bold text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm text-primary">dashboard</span>
                      Admin Dashboard
                    </Link>
                  )}

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-label font-bold text-error hover:bg-error-container/30 rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">logout</span>
                    Keluar / Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-xs font-label font-bold text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm text-primary">login</span>
                    Masuk (Login)
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-xs font-label font-bold text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm text-primary">person_add</span>
                    Daftar Akun Baru
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-b border-surface-container-high px-6 py-4 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block font-label text-xs uppercase tracking-widest text-on-surface hover:text-primary py-2 border-b border-surface-container-high"
            >
              {link.label}
            </Link>
          ))}
          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-label font-bold text-xs text-primary py-2"
            >
              ⭐ Admin Dashboard
            </Link>
          )}
        </div>
      )}

      {/* Search Input Bar Overlay */}
      <div className={`absolute top-full left-0 w-full transition-all duration-300 overflow-hidden ${
        searchOpen ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="bg-surface-container-lowest border-b border-surface-container-high shadow-md">
          <form onSubmit={handleSearch} className="max-w-7xl mx-auto px-6 py-3 flex gap-3">
            <div className="flex-1 flex items-center bg-surface-container-low rounded-xl px-4 py-2 border border-outline-variant/30 focus-within:border-primary">
              <span className="material-symbols-outlined text-on-surface-variant mr-2 text-sm">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sneaker langka (misal: Air Jordan 1, Nike Dunk, Size 42)..."
                autoFocus={searchOpen}
                className="bg-transparent border-none focus:outline-none font-body text-xs text-on-surface w-full"
              />
            </div>
            <button
              type="submit"
              className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-5 py-2 rounded-xl font-label text-xs tracking-wide hover:opacity-90 font-bold"
            >
              Cari
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
