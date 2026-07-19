import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { cart, user, logout } = useContext(CartContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Track scroll for enhanced nav styling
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

  // Close dropdown on route change
  useEffect(() => {
    setDropdownOpen(false);
    setSearchOpen(false);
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

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
      scrolled
        ? 'bg-white/70 backdrop-blur-2xl shadow-lg shadow-secondary/5 border-b border-white/30'
        : 'bg-white/40 backdrop-blur-xl border-b border-white/20'
    }`} style={{ height: '72px' }}>
      <div className="flex justify-between items-center px-4 md:px-16 h-full w-full mx-auto max-w-[1440px]">
        {/* Logo */}
        <Link to="/" className="font-display-lg text-[28px] md:text-[32px] font-extrabold tracking-tighter text-secondary hover:text-secondary/80 transition-colors">
          GutShoes
        </Link>

        {/* Center Links */}
        <div className="hidden md:flex items-center gap-8">
          {[
            { to: '/browse', label: 'Shop' },
            { to: '#', label: 'Drops' },
            { to: '#', label: 'Market' },
            { to: '#', label: 'Authenticity' },
          ].map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`font-headline-md text-[16px] transition-all duration-300 relative pb-1 ${
                isActive(link.to)
                  ? 'text-secondary font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-secondary after:rounded-full'
                  : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 relative">
          {/* Search Toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-full hover:bg-white/40 transition-all text-on-surface-variant hover:text-secondary"
          >
            <span className="material-symbols-outlined text-[22px]">search</span>
          </button>

          {/* Cart Icon */}
          <Link to="/checkout" className="p-2 rounded-full hover:bg-white/40 transition-all relative text-on-surface-variant hover:text-secondary">
            <span className="material-symbols-outlined text-[22px]">shopping_cart</span>
            {cart.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-secondary text-white font-label-sm text-[10px] rounded-full w-[18px] h-[18px] flex items-center justify-center font-bold shadow-md">
                {cart.length}
              </span>
            )}
          </Link>

          {/* User Icon & Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)} 
              className={`p-2 rounded-full transition-all flex items-center gap-1 ${
                dropdownOpen ? 'bg-secondary/10 text-secondary' : 'hover:bg-white/40 text-on-surface-variant hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">person</span>
              {user && <span className="hidden sm:inline font-label-sm text-[11px] font-bold">{user.name.split(' ')[0]}</span>}
            </button>

            {/* Dropdown Menu */}
            <div className={`absolute right-0 mt-2 w-52 glass-panel-strong rounded-xl shadow-2xl p-1.5 z-50 border border-white/50 transition-all duration-200 origin-top-right ${
              dropdownOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
            }`}>
              {user ? (
                <>
                  <div className="px-3 py-2.5 mb-1">
                    <p className="font-bold text-sm text-on-surface truncate">{user.name}</p>
                    <p className="text-[11px] text-on-surface-variant font-label-sm truncate capitalize mt-0.5">{user.role}</p>
                  </div>
                  <div className="h-px bg-on-surface/5 mx-2 mb-1" />
                  
                  {user.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary/10 rounded-lg transition-colors font-semibold text-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px] text-secondary">dashboard</span>
                      Admin Dashboard
                    </Link>
                  )}

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-error hover:bg-error/5 rounded-lg transition-colors font-semibold"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-secondary/10 rounded-lg transition-colors font-semibold text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px] text-secondary">login</span>
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-secondary/10 rounded-lg transition-colors font-semibold text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px] text-secondary">person_add</span>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar Overlay */}
      <div className={`absolute top-full left-0 w-full transition-all duration-300 overflow-hidden ${
        searchOpen ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="bg-white/80 backdrop-blur-xl border-b border-white/30 shadow-lg">
          <form onSubmit={handleSearch} className="max-w-[1440px] mx-auto px-4 md:px-16 py-3 flex gap-3">
            <div className="flex-1 flex items-center bg-white/90 rounded-xl px-4 py-2 border border-outline-variant/30 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all">
              <span className="material-symbols-outlined text-on-surface-variant mr-2 text-[20px]">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sneakers..."
                autoFocus={searchOpen}
                className="bg-transparent border-none focus:ring-0 focus:outline-none text-sm w-full text-on-surface placeholder:text-on-surface-variant/50 font-body-md"
              />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-on-surface-variant hover:text-secondary p-2"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
