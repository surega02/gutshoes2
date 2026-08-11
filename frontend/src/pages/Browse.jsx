import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart, apiUrl } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [maxPrice, setMaxPrice] = useState(25000000);
  const [sortBy, setSortBy] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state with URL params
  useEffect(() => {
    const brandParam = searchParams.get('brand');
    const searchParam = searchParams.get('search');
    const sortParam = searchParams.get('sort_by');

    if (brandParam) setSelectedBrands([brandParam]);
    if (searchParam) setSearchTerm(searchParam);
    if (sortParam) setSortBy(sortParam);
  }, [searchParams]);

  // Load brands and sizes metadata
  useEffect(() => {
    fetch(`${apiUrl}/products/brands`)
      .then((res) => res.json())
      .then((data) => setBrands(Array.isArray(data) ? data : []))
      .catch(console.error);

    fetch(`${apiUrl}/products/sizes`)
      .then((res) => res.json())
      .then((data) => setAvailableSizes(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, [apiUrl]);

  // Fetch products with active filter parameters
  useEffect(() => {
    setLoading(true);

    const queryParams = new URLSearchParams();
    if (selectedBrands.length > 0) queryParams.set('brands', selectedBrands.join(','));
    if (selectedSizes.length > 0) queryParams.set('sizes', selectedSizes.join(','));
    if (selectedConditions.length > 0) queryParams.set('conditions', selectedConditions.join(','));
    if (searchTerm) queryParams.set('search', searchTerm);
    if (sortBy) queryParams.set('sort_by', sortBy);
    if (maxPrice < 25000000) queryParams.set('max_price', maxPrice);

    fetch(`${apiUrl}/products?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [apiUrl, selectedBrands, selectedSizes, selectedConditions, searchTerm, sortBy, maxPrice]);

  const toggleBrand = (b) => {
    setSelectedBrands((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b]
    );
  };

  const toggleSize = (sz) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const toggleCondition = (cond) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((item) => item !== cond) : [...prev, cond]
    );
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedSizes([]);
    setSelectedConditions([]);
    setMaxPrice(25000000);
    setSearchTerm('');
    setSortBy('newest');
    setSearchParams({});
  };

  const hasActiveFilters = selectedBrands.length > 0 || selectedSizes.length > 0 || selectedConditions.length > 0 || searchTerm || maxPrice < 25000000;

  return (
    <main className="pt-16 pb-24 min-h-screen bg-background text-on-background font-body">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8">
        
        {/* Page Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-surface-dim pb-6">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-1 font-bold">ARCHIVAL VAULT</span>
            <h1 className="font-headline text-4xl text-on-surface mb-2 font-normal">Curated Collection</h1>
            <p className="font-body text-on-surface-variant max-w-xl text-sm leading-relaxed">
              Temukan sepatu sneaker langka dan 100% terverifikasi fisik dari vault GutShoes.
            </p>
          </div>

          {/* Mobile Filter Toggle & Quick Sort */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden bg-surface-container-high text-on-surface font-label text-xs font-bold px-4 py-2 rounded-full border border-outline-variant/20 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">tune</span>
              Filter {hasActiveFilters && '•'}
            </button>

            <div className="flex items-center gap-2">
              <span className="font-label text-xs uppercase text-on-surface-variant font-semibold hidden sm:inline">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-surface-container-highest text-on-surface rounded-full px-4 py-2 font-label text-xs outline-none cursor-pointer border border-outline-variant/20"
              >
                <option value="newest">Paling Baru</option>
                <option value="price_low">Harga: Terendah</option>
                <option value="price_high">Harga: Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2-COLUMN SIDE-BY-SIDE LAYOUT */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* ─── LEFT SIDEBAR: FILTER PANEL ─── */}
          <aside className={`w-full lg:w-72 flex-shrink-0 bg-surface-container-low p-6 rounded-2xl border border-outline-variant/15 space-y-6 ${
            mobileFilterOpen ? 'block' : 'hidden lg:block'
          } sticky top-24`}>
            
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">tune</span>
                <h3 className="font-headline font-bold text-base text-on-surface">Filter Katalog</h3>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-error font-label text-[11px] underline font-bold"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Active Search Term */}
            {searchTerm && (
              <div>
                <span className="font-label text-[10px] uppercase tracking-wider text-secondary font-bold block mb-1.5">Kata Kunci:</span>
                <div className="flex items-center justify-between bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-xs font-bold">
                  <span className="truncate">"{searchTerm}"</span>
                  <button onClick={() => setSearchTerm('')} className="ml-2 hover:text-error">✕</button>
                </div>
              </div>
            )}

            {/* Brand Filter */}
            <div>
              <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Brand:</span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {brands.map((b) => (
                  <label
                    key={b}
                    onClick={() => toggleBrand(b)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-label cursor-pointer transition-colors ${
                      selectedBrands.includes(b)
                        ? 'bg-primary text-on-primary font-bold'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/15'
                    }`}
                  >
                    <span>{b}</span>
                    {selectedBrands.includes(b) && <span className="material-symbols-outlined text-xs">check</span>}
                  </label>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div>
              <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Kondisi Sepatu:</span>
              <div className="space-y-1.5">
                {['Deadstock / BNIB', 'New In Box', 'Pre-owned / VNDS'].map((cond) => (
                  <label
                    key={cond}
                    onClick={() => toggleCondition(cond)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-label cursor-pointer transition-colors ${
                      selectedConditions.includes(cond)
                        ? 'bg-tertiary text-on-tertiary font-bold'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/15'
                    }`}
                  >
                    <span>{cond}</span>
                    {selectedConditions.includes(cond) && <span className="material-symbols-outlined text-xs">check</span>}
                  </label>
                ))}
              </div>
            </div>

            {/* Size Filter Grid */}
            {availableSizes.length > 0 && (
              <div>
                <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Ukuran (EU):</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => toggleSize(sz)}
                      className={`h-8 rounded-lg font-label text-xs flex items-center justify-center transition-colors ${
                        selectedSizes.includes(sz)
                          ? 'bg-primary text-on-primary font-bold'
                          : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/15 font-medium'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Max Price Range Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold">Maksimal Harga:</span>
                <span className="font-label text-xs font-bold text-primary">{formatIDR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={1000000}
                max={25000000}
                step={500000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>
          </aside>

          {/* ─── RIGHT MAIN: PRODUCT GRID ─── */}
          <div className="flex-1 w-full">
            
            {/* Results Count Header */}
            <div className="mb-4 flex items-center justify-between text-xs text-on-surface-variant font-label">
              <span>Menampilkan <strong className="text-on-surface font-bold">{products.length}</strong> pasang sepatu terverifikasi</span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-surface-container-low p-6 rounded-2xl h-[380px] animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-surface-container-low rounded-3xl border border-outline-variant/20">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-4">search_off</span>
                <h3 className="font-headline text-2xl text-on-surface mb-2 font-bold">Produk Tidak Ditemukan</h3>
                <p className="font-body text-on-surface-variant text-sm max-w-md mx-auto mb-6">
                  Tidak ada produk yang cocok dengan kombinasi filter Anda saat ini.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="bg-primary text-on-primary px-6 py-2.5 rounded-xl font-label text-xs tracking-wider uppercase font-bold"
                >
                  Tampilkan Semua Sepatu
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => {
                  const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
                  return (
                    <article
                      key={product.id}
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="group bg-surface-container-lowest rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300 flex flex-col h-full border border-outline-variant/20 shadow-sm cursor-pointer"
                    >
                      {/* Image Frame */}
                      <div className="relative aspect-square p-6 bg-surface-container flex items-center justify-center overflow-hidden">
                        <img 
                          className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500" 
                          src={mainPhoto} 
                          alt={product.name} 
                        />
                        
                        {/* Condition Badge */}
                        <div className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface px-2.5 py-1 rounded-full text-[10px] font-label font-bold uppercase tracking-wider border border-outline-variant/20">
                          {product.condition}
                        </div>

                        {/* Verified Badge */}
                        <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-label font-bold flex items-center gap-1 shadow-xs">
                          <span className="material-symbols-outlined text-[12px]">verified</span>
                          VERIFIED
                        </div>
                      </div>

                      {/* Card Content Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold">{product.brand}</span>
                            <span className="bg-surface-container-high text-on-surface-variant font-label text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Size {product.size} EU
                            </span>
                          </div>

                          <h3 className="font-headline text-base text-on-background group-hover:text-primary transition-colors font-semibold truncate mb-2">
                            {product.name}
                          </h3>
                        </div>

                        <div className="pt-3 border-t border-surface-container flex items-center justify-between">
                          <div>
                            <span className="font-label text-[10px] uppercase text-on-surface-variant block">Harga Fix</span>
                            <p className="font-headline text-base text-primary font-bold">{formatIDR(product.base_price)}</p>
                          </div>

                          {/* Icon-Only Add to Cart Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            className="w-10 h-10 bg-primary hover:bg-primary-container text-on-primary rounded-xl flex items-center justify-center shadow-xs active:scale-95 transition-all"
                            title="Tambah ke Keranjang"
                          >
                            <span className="material-symbols-outlined text-lg">shopping_bag</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
