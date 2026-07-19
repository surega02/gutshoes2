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
  const [maxPrice, setMaxPrice] = useState(2000);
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
    let url = `${apiUrl}/products?search=${search}`;
    if (selectedBrands.length > 0) {
      url += `&brand=${selectedBrands.join(',')}`;
    }
    if (selectedSizes.length > 0) {
      url += `&size=${selectedSizes.join(',')}`;
    }
    if (selectedConditions.length > 0) {
      url += `&condition=${selectedConditions.join(',')}`;
    }
    url += `&max_price=${maxPrice}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedBrands, selectedSizes, selectedConditions, maxPrice, search, apiUrl]);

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
    setMaxPrice(2000);
    setSearch('');
  };

  // Sort products client-side
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return parseFloat(a.base_price) - parseFloat(b.base_price);
      case 'price-high': return parseFloat(b.base_price) - parseFloat(a.base_price);
      case 'name': return a.name.localeCompare(b.name);
      default: return 0; // newest (default API order)
    }
  });

  const activeFilterCount = selectedBrands.length + selectedSizes.length + selectedConditions.length + (maxPrice < 2000 ? 1 : 0);

  return (
    <main className="pt-[72px] pb-16 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-16 pt-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* ─── Sidebar Filters ─── */}
          <aside className="w-full md:w-[280px] shrink-0">
            <div className="glass-panel-strong rounded-2xl p-6 sticky top-[88px]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-headline-md text-lg font-bold text-on-surface">Filters</h2>
                {activeFilterCount > 0 && (
                  <button 
                    onClick={clearAllFilters}
                    className="font-label-sm text-[11px] text-secondary hover:underline cursor-pointer font-bold uppercase tracking-wider"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Brand Filter */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-on-surface">Brand</h3>
                <div className="space-y-2">
                  {brands.map((brand) => (
                    <label key={brand} className="flex items-center gap-3 cursor-pointer group py-0.5">
                      <input 
                        type="checkbox" 
                        checked={selectedBrands.includes(brand)}
                        onChange={() => handleBrandChange(brand)}
                        className="rounded text-secondary focus:ring-secondary w-4 h-4 border-outline-variant/50 bg-white/60"
                      />
                      <span className="text-sm group-hover:text-secondary transition-colors text-on-surface-variant font-body-md">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-on-surface">Size (US)</h3>
                <div className="grid grid-cols-4 gap-2">
                  {sizes.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeClick(size)}
                        className={`py-2 rounded-lg text-[12px] font-bold cursor-pointer transition-all border ${
                          isSelected 
                            ? 'bg-secondary text-white shadow-md border-secondary' 
                            : 'bg-white/60 hover:border-secondary/50 text-on-surface border-outline-variant/30'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-headline-md text-sm font-bold mb-3 text-on-surface">Price Range</h3>
                <input 
                  type="range" 
                  min="0"
                  max="2000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between mt-2 font-label-sm text-[11px] text-on-surface-variant">
                  <span>{formatIDR(0)}</span>
                  <span className="font-bold text-secondary">{formatIDR(maxPrice)}+</span>
                </div>
              </div>

              {/* Condition Filter */}
              <div>
                <h3 className="font-headline-md text-sm font-bold mb-3 text-on-surface">Condition</h3>
                <div className="space-y-2">
                  {['New / Deadstock', 'Pre-owned'].map((cond) => (
                    <label key={cond} className="flex items-center gap-3 cursor-pointer group py-0.5">
                      <input 
                        type="checkbox"
                        checked={selectedConditions.includes(cond)}
                        onChange={() => handleConditionChange(cond)}
                        className="rounded text-secondary focus:ring-secondary w-4 h-4 border-outline-variant/50 bg-white/60"
                      />
                      <span className="text-sm group-hover:text-secondary transition-colors text-on-surface-variant font-body-md">{cond}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* ─── Product Catalog ─── */}
          <section className="flex-1">
            {/* Header with Title, Count, and Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <div>
                <h1 className="font-display-lg text-[32px] md:text-[40px] text-on-surface font-extrabold tracking-tight">Browse Shop</h1>
                <p className="font-body-md text-sm text-on-surface-variant mt-1">
                  Showing {sortedProducts.length} results
                  {search && <span className="text-secondary font-bold"> for "{search}"</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider">Sort by:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white/80 border border-outline-variant/30 rounded-lg px-3 py-2 text-sm font-headline-md text-on-surface focus:ring-2 focus:ring-secondary/20 focus:border-secondary cursor-pointer"
                >
                  <option value="newest">Trending</option>
                  <option value="price-low">Price: Low → High</option>
                  <option value="price-high">Price: High → Low</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-panel p-4 rounded-2xl animate-fade-in-up">
                    <div className="aspect-[4/5] rounded-xl skeleton mb-4" />
                    <div className="h-4 skeleton mb-2 w-1/3" />
                    <div className="h-5 skeleton mb-2 w-3/4" />
                    <div className="h-4 skeleton w-1/2" />
                  </div>
                ))}
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="glass-panel-strong rounded-2xl p-16 text-center">
                <span className="material-symbols-outlined text-[56px] text-secondary/40 mb-4 block">search_off</span>
                <h3 className="font-headline-md font-bold text-on-surface text-xl mb-2">No Sneakers Found</h3>
                <p className="font-body-md text-sm text-on-surface-variant">Try loosening your filters or search keywords.</p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 bg-secondary text-white px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer hover:bg-secondary/90 transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
                {sortedProducts.map((product) => {
                  const mainPhoto = product.media && product.media[0] ? product.media[0].file_url : 'https://placehold.co/600';
                  return (
                    <div 
                      key={product.id} 
                      className="glass-panel p-4 rounded-2xl group card-hover cursor-pointer flex flex-col animate-fade-in-up"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      {/* Image */}
                      <div className="relative aspect-[4/5] rounded-xl bg-white/50 mb-4 overflow-hidden flex items-center justify-center p-6">
                        <img 
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                          src={mainPhoto} 
                          alt={product.name} 
                        />
                        {/* Verified Badge */}
                        {product.verification && (
                          <div className="absolute top-3 left-3 bg-tertiary-container/90 text-on-tertiary-container px-3 py-1 rounded-full flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] font-bold text-[#005b6b]" style={{fontVariationSettings: "'FILL' 1"}}>verified</span>
                            <span className="font-label-sm text-[10px] text-[#005b6b] font-bold">Verified</span>
                          </div>
                        )}
                        {/* Wishlist */}
                        <button 
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error shadow-sm transition-all opacity-0 group-hover:opacity-100"
                        >
                          <span className="material-symbols-outlined text-[18px]">favorite</span>
                        </button>
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 flex flex-col px-1">
                        <span className="font-label-sm text-[10px] text-secondary uppercase tracking-[0.15em] font-bold mb-1">
                          {product.brand}
                        </span>
                        <h3 className="font-headline-md text-[15px] text-on-surface font-bold mb-1 truncate">{product.name}</h3>
                        
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div>
                            <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider">Lowest Ask</span>
                            <p className="font-headline-md text-lg text-secondary font-extrabold">{formatIDR(product.base_price)}</p>
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            className="bg-secondary text-white px-5 py-2 rounded-lg font-headline-md text-[13px] font-bold hover:bg-secondary/90 active:scale-95 transition-all"
                          >
                            Buy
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
