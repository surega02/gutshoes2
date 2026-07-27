import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { cart, user, logout } = useContext(CartContext);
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
    { to: '/browse', label: 'Katalog Sepatu' },
    { to: '/browse?sort_by=newest', label: 'Rilis Terbaru' },
    { to: '/#verification-trust', label: 'Garansi Keaslian' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-white/90 backdrop-blur-md shadow-md border-b border-slate-200/80'
        : 'bg-white/70 backdrop-blur-sm border-b border-slate-200/50'
    }`} style={{ height: '72px' }}>
      <div className="flex justify-between items-center px-4 md:px-16 h-full w-full mx-auto max-w-[1440px]">
        
        {/* Brand Logo */}
        <Link to="/" className="font-extrabold text-2xl md:text-3xl tracking-tight text-secondary hover:opacity-90 transition-opacity">
          GutShoes
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isExternalAnchor = link.to.includes('#');
            return isExternalAnchor ? (
              <a
                key={link.label}
                href={link.to}
                className="text-xs uppercase font-extrabold tracking-wider text-slate-700 hover:text-secondary transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className={`text-xs uppercase font-extrabold tracking-wider transition-colors relative py-1 ${
                  location.pathname === link.to
                    ? 'text-secondary border-b-2 border-secondary'
                    : 'text-slate-700 hover:text-secondary'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2">
          
          {/* Search Button */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
            title="Cari Sepatu"
          >
            <span className="material-symbols-outlined text-xl">search</span>
          </button>

          {/* Shopping Cart Button */}
          <Link to="/checkout" className="p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors relative" title="Keranjang Belanja">
            <span className="material-symbols-outlined text-xl">shopping_cart</span>
            {cart.length > 0 && (
              <span className="absolute top-0 right-0 bg-secondary text-white text-[10px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                {cart.length}
              </span>
            )}
          </Link>

          {/* User Menu Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)} 
              className={`p-2 rounded-full transition-colors flex items-center gap-1.5 ${
                dropdownOpen ? 'bg-secondary/10 text-secondary' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-xl">person</span>
              {user && <span className="hidden sm:inline text-xs font-bold">{user.name.split(' ')[0]}</span>}
            </button>

            {/* Profile Dropdown */}
            <div className={`absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl p-2 z-50 border border-slate-200 transition-all origin-top-right ${
              dropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
            }`}>
              {user ? (
                <>
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-bold text-xs text-slate-900 truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{user.role}</p>
                  </div>
                  
                  {user.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm text-secondary">dashboard</span>
                      Admin Dashboard
                    </Link>
                  )}

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
                    className="flex items-center gap-2 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm text-secondary">login</span>
                    Masuk (Login)
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm text-secondary">person_add</span>
                    Daftar Akun Baru
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-full"
          >
            <span className="material-symbols-outlined text-xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 shadow-lg animate-fade-in-up">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block font-bold text-xs uppercase tracking-wider text-slate-800 hover:text-secondary py-2 border-b border-slate-100"
            >
              {link.label}
            </Link>
          ))}
          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block font-bold text-xs text-secondary py-2"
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
        <div className="bg-white border-b border-slate-200 shadow-md">
          <form onSubmit={handleSearch} className="max-w-[1440px] mx-auto px-4 md:px-16 py-3 flex gap-2">
            <div className="flex-1 flex items-center bg-slate-100 rounded-xl px-4 py-2 border border-slate-200">
              <span className="material-symbols-outlined text-slate-400 mr-2 text-sm">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sepatu (misal: Air Jordan 1, Nike Dunk, Size 42)..."
                autoFocus={searchOpen}
                className="bg-transparent border-none focus:outline-none text-xs font-bold w-full text-slate-800"
              />
            </div>
            <button
              type="submit"
              className="bg-secondary text-white px-4 py-2 rounded-xl text-xs font-bold"
            >
              Cari
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
