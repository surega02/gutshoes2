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

  return (
    <main className="pt-16 pb-24 min-h-screen bg-background text-on-background font-body">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8">
        
        {/* Page Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-surface-dim pb-6">
          <div>
            <span className="font-label text-tertiary tracking-widest text-xs uppercase block mb-1 font-bold">ARCHIVAL VAULT</span>
            <h1 className="font-headline text-4xl text-on-surface mb-2 font-normal">Curated Collection</h1>
            <p className="font-body text-on-surface-variant max-w-xl text-sm leading-relaxed">
              Temukan sepatu sneaker langka dan 100% terverifikasi fisik dari vault GutShoes.
            </p>
          </div>

          {/* Quick Sort & Clear */}
          <div className="flex items-center gap-3">
            <span className="font-label text-xs uppercase text-on-surface-variant font-semibold">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-surface-container-highest text-on-surface rounded-full px-4 py-2 font-label text-xs outline-none cursor-pointer border border-outline-variant/20"
            >
              <option value="newest">Paling Baru</option>
              <option value="price_low">Harga: Terendah</option>
              <option value="price_high">Harga: Tertinggi</option>
            </select>

            {(selectedBrands.length > 0 || selectedSizes.length > 0 || selectedConditions.length > 0 || searchTerm) && (
              <button
                onClick={clearAllFilters}
                className="text-error font-label text-xs underline font-bold px-2 py-1"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills Section */}
        <div className="mb-8 space-y-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant/15">
          {/* Search Term Indicator */}
          {searchTerm && (
            <div className="flex items-center gap-2 mb-2">
              <span className="font-label text-xs text-on-surface-variant font-bold">Kata Kunci:</span>
              <span className="bg-primary text-on-primary text-xs px-3 py-1 rounded-full font-label flex items-center gap-1 font-bold">
                "{searchTerm}"
                <button onClick={() => setSearchTerm('')} className="ml-1 hover:text-white">✕</button>
              </span>
            </div>
          )}

          {/* Brands Pills */}
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Brand:</span>
            <div className="flex flex-wrap gap-2">
              {brands.map((b) => (
                <button
                  key={b}
                  onClick={() => toggleBrand(b)}
                  className={`px-4 py-1.5 rounded-full font-label text-xs transition-colors ${
                    selectedBrands.includes(b)
                      ? 'bg-primary text-on-primary font-bold'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/20 font-medium'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Conditions Pills */}
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Kondisi Sepatu:</span>
            <div className="flex flex-wrap gap-2">
              {['Deadstock / BNIB', 'New In Box', 'Pre-owned / VNDS'].map((cond) => (
                <button
                  key={cond}
                  onClick={() => toggleCondition(cond)}
                  className={`px-4 py-1.5 rounded-full font-label text-xs transition-colors ${
                    selectedConditions.includes(cond)
                      ? 'bg-tertiary text-on-tertiary font-bold'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/20 font-medium'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes Pills */}
          {availableSizes.length > 0 && (
            <div>
              <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold block mb-2">Ukuran (EU):</span>
              <div className="flex flex-wrap gap-1.5">
                {availableSizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => toggleSize(sz)}
                    className={`w-9 h-9 rounded-xl font-label text-xs flex items-center justify-center transition-colors ${
                      selectedSizes.includes(sz)
                        ? 'bg-primary text-on-primary font-bold'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/20 font-medium'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Product Catalog Bento Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => {
              const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
              return (
                <article
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group bg-surface-container-lowest rounded-2xl overflow-hidden hover:bg-surface-container-low transition-colors duration-300 flex flex-col h-full border border-outline-variant/20 shadow-sm cursor-pointer"
                >
                  <div className="relative aspect-square p-6 bg-surface-container flex items-center justify-center overflow-hidden">
                    <img 
                      className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500" 
                      src={mainPhoto} 
                      alt={product.name} 
                    />
                    
                    {/* Condition Pill */}
                    <div className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface px-2.5 py-1 rounded-full text-[10px] font-label font-bold uppercase tracking-wider border border-outline-variant/20">
                      {product.condition}
                    </div>

                    {/* Stock badge */}
                    <div className="absolute bottom-3 left-3 bg-on-surface text-surface text-[10px] font-label font-bold px-2 py-0.5 rounded-md">
                      Size {product.size} EU
                    </div>

                    {/* Add to Cart Quick Action */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="absolute bottom-3 right-3 w-9 h-9 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform"
                      title="Tambah ke Keranjang"
                    >
                      <span className="material-symbols-outlined text-lg">add_shopping_bag</span>
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="font-label text-[11px] uppercase tracking-wider text-secondary font-bold">{product.brand}</span>
                      <h3 className="font-headline text-lg text-on-background group-hover:text-primary transition-colors font-semibold truncate mt-0.5 mb-2">
                        {product.name}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-surface-container flex items-center justify-between">
                      <div>
                        <span className="font-label text-[10px] uppercase text-on-surface-variant block">Harga Fix</span>
                        <p className="font-headline text-base text-primary font-bold">{formatIDR(product.base_price)}</p>
                      </div>

                      <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-label font-bold border border-emerald-200">
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                        VERIFIED
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
