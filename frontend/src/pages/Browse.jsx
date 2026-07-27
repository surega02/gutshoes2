import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function Browse() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart, apiUrl } = useContext(CartContext);
  
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [maxPrice, setMaxPrice] = useState(25000000);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Read initial query params
  useEffect(() => {
    const brandParam = searchParams.get('brand');
    const searchParam = searchParams.get('search');
    if (brandParam) {
      setSelectedBrands([brandParam]);
    }
    if (searchParam) {
      setSearch(searchParam);
    }
  }, [searchParams]);

  // Fetch filter options (brands & sizes)
  useEffect(() => {
    fetch(`${apiUrl}/products/brands`)
      .then((res) => res.json())
      .then((data) => setBrands(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err));

    fetch(`${apiUrl}/products/sizes`)
      .then((res) => res.json())
      .then((data) => setSizes(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err));
  }, [apiUrl]);

  // Fetch products with active filters
  useEffect(() => {
    setLoading(true);
    let url = `${apiUrl}/products?search=${encodeURIComponent(search)}`;
    if (selectedBrands.length > 0) {
      url += `&brand=${encodeURIComponent(selectedBrands.join(','))}`;
    }
    if (selectedSizes.length > 0) {
      url += `&size=${encodeURIComponent(selectedSizes.join(','))}`;
    }
    if (selectedConditions.length > 0) {
      url += `&condition=${encodeURIComponent(selectedConditions.join(','))}`;
    }
    url += `&max_price=${maxPrice}&sort_by=${sortBy}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedBrands, selectedSizes, selectedConditions, maxPrice, search, sortBy, apiUrl]);

  const handleBrandChange = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleSizeClick = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleConditionChange = (condition) => {
    setSelectedConditions((prev) =>
      prev.includes(condition) ? prev.filter((c) => c !== condition) : [...prev, condition]
    );
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedSizes([]);
    setSelectedConditions([]);
    setMaxPrice(25000000);
    setSearch('');
    setSortBy('newest');
  };

  const activeFilterCount = selectedBrands.length + selectedSizes.length + selectedConditions.length + (maxPrice < 25000000 ? 1 : 0);

  return (
    <main className="pt-[64px] pb-16 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* ─── Sidebar Filters ─── */}
          <aside className="w-full md:w-[280px] shrink-0">
            <div className="glass-panel-strong rounded-2xl p-6 sticky top-[88px] border border-slate-200">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
                <h2 className="font-headline-md text-lg font-bold text-slate-900">Filter Katalog</h2>
                {activeFilterCount > 0 && (
                  <button 
                    onClick={clearAllFilters}
                    className="text-xs text-secondary hover:underline cursor-pointer font-bold uppercase tracking-wider"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* Brand Filter */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-slate-800">Brand</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {brands.map((brand) => (
                    <label key={brand} className="flex items-center gap-3 cursor-pointer group py-0.5">
                      <input 
                        type="checkbox" 
                        checked={selectedBrands.includes(brand)}
                        onChange={() => handleBrandChange(brand)}
                        className="rounded text-secondary focus:ring-secondary w-4 h-4 border-slate-300"
                      />
                      <span className="text-sm group-hover:text-secondary text-slate-600 font-medium">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-slate-800">Ukuran Sepatu (EU)</h3>
                <div className="grid grid-cols-4 gap-2">
                  {sizes.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeClick(size)}
                        className={`py-2 rounded-lg text-[12px] font-bold cursor-pointer transition-all border ${
                          isSelected 
                            ? 'bg-secondary text-white shadow-sm border-secondary' 
                            : 'bg-white hover:border-secondary text-slate-700 border-slate-200'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Condition Filter */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-slate-800">Kondisi Sepatu</h3>
                <div className="space-y-2">
                  {[
                    { label: 'Deadstock / BNIB (Brand New In Box)', value: 'Deadstock' },
                    { label: 'New In Box', value: 'New In Box' },
                    { label: 'VNDS / Pre-owned (Like New)', value: 'Pre-owned' },
                  ].map((cond) => (
                    <label key={cond.value} className="flex items-center gap-3 cursor-pointer group py-0.5">
                      <input 
                        type="checkbox"
                        checked={selectedConditions.includes(cond.value)}
                        onChange={() => handleConditionChange(cond.value)}
                        className="rounded text-secondary focus:ring-secondary w-4 h-4 border-slate-300"
                      />
                      <span className="text-xs group-hover:text-secondary text-slate-600 font-medium">{cond.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="font-headline-md text-sm font-bold mb-3 text-slate-800">Maksimal Harga</h3>
                <input 
                  type="range" 
                  min="1000000"
                  max="25000000"
                  step="500000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="w-full accent-secondary cursor-pointer"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-500 font-medium">
                  <span>{formatIDR(1000000)}</span>
                  <span className="font-bold text-secondary">{formatIDR(maxPrice)}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* ─── Product Catalog ─── */}
          <section className="flex-1">
            {/* Header with Title & Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h1 className="font-display-lg text-2xl md:text-3xl text-slate-900 font-extrabold tracking-tight">Katalog Sneaker Authentic</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Menampilkan {products.length} produk terverifikasi
                  {search && <span className="text-secondary font-bold"> untuk "{search}"</span>}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Urutkan:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-secondary/20 focus:border-secondary cursor-pointer"
                >
                  <option value="newest">Paling Baru Drop</option>
                  <option value="price_low">Harga: Terendah → Tertinggi</option>
                  <option value="price_high">Harga: Tertinggi → Terendah</option>
                  <option value="popular">Paling Populer</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-panel p-4 rounded-2xl animate-fade-in-up">
                    <div className="aspect-square rounded-xl bg-slate-200 animate-pulse mb-4" />
                    <div className="h-4 bg-slate-200 animate-pulse mb-2 w-1/3" />
                    <div className="h-5 bg-slate-200 animate-pulse mb-2 w-3/4" />
                    <div className="h-4 bg-slate-200 animate-pulse w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center border border-slate-200">
                <span className="material-symbols-outlined text-[56px] text-slate-300 mb-4 block">search_off</span>
                <h3 className="font-headline-md font-bold text-slate-900 text-xl mb-2">Sneaker Tidak Ditemukan</h3>
                <p className="text-sm text-slate-500">Coba ubah kata kunci pencarian atau reset filter Anda.</p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 bg-secondary text-white px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer hover:bg-secondary/90 transition-all shadow-sm"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => {
                  const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
                  return (
                    <div 
                      key={product.id} 
                      className="bg-white border border-slate-200 p-4 rounded-2xl group card-hover cursor-pointer flex flex-col hover:border-secondary/50 transition-all shadow-sm"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      {/* Image */}
                      <div className="relative aspect-square rounded-xl bg-slate-50 mb-4 overflow-hidden flex items-center justify-center p-4">
                        <img 
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                          src={mainPhoto} 
                          alt={product.name} 
                        />

                        {/* Verified Badge */}
                        <div className="absolute top-3 left-3 bg-emerald-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">verified</span>
                          <span className="font-label-sm text-[9px] font-bold">VERIFIED</span>
                        </div>

                        {/* Stock Badge */}
                        <div className="absolute top-3 right-3 bg-amber-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                          STOK TINGGAL 1
                        </div>

                        {/* Size Badge */}
                        <div className="absolute bottom-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Size {product.size} EU
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 flex flex-col">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                          {product.brand}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 mb-1 truncate">{product.name}</h3>
                        
                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
                          <div>
                            <span className="text-[10px] text-slate-400 block uppercase font-medium">Harga Fix</span>
                            <p className="font-bold text-base text-secondary">{formatIDR(product.base_price)}</p>
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            className="bg-secondary text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-secondary/90 active:scale-95 transition-all shadow-sm flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">shopping_cart</span>
                            Beli
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
