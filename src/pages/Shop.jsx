import React, { useState, useEffect, useMemo } from 'react';
import SelectField from '../components/SelectField';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { products as initialProducts, categories as initialCategories } from '../data/mockData';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import CategoryChips from '../components/CategoryChips';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import Breadcrumb from '../components/Breadcrumb';
import RelatedBlogsSection from '../components/RelatedBlogsSection';
import { RiSearchLine, RiFilterLine } from 'react-icons/ri';

const readSsrCategoryProducts = () => {
  try {
    const el = document.getElementById('ssr-category-products');
    if (!el || !el.textContent) return [];
    const parsed = JSON.parse(el.textContent);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};

const Shop = () => {
  const { productsList, productsLoaded, categories: appCategories } = useApp();
  const ssrProducts = useMemo(() => readSsrCategoryProducts(), []);
  const products = (productsList && productsList.length > 0) ? productsList : ssrProducts;
  const rawCategories = (appCategories && appCategories.length > 0) ? appCategories : initialCategories;
  const categories = useMemo(() => {
    return rawCategories.filter(c => c && !['groceries', 'sneakers', 'gaming-vr'].includes(c.id) && (c.count === undefined || Number(c.count) > 0));
  }, [rawCategories]);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  // Category comes from the real URL /category/:categoryId (task D6); ?category= still works
  const { categoryId } = useParams();
  const categoryParam = categoryId || searchParams.get('category') || 'all';
  const searchParam = searchParams.get('search') || '';
  const filterParam = searchParams.get('filter') || '';
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const basePath = categoryId ? `/category/${encodeURIComponent(categoryId)}` : '/shop';

  // Filter state
  const [filters, setFilters] = useState({
    search: searchParam,
    category: categoryParam,
    priceRange: { min: 0, max: '' },
    rating: 0,
    sortBy: 'latest',
    page: pageParam
  });

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync category and search query from URL search parameters
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: categoryParam,
      search: searchParam,
      page: pageParam
    }));
  }, [categoryParam, searchParam, pageParam]);

  // Real number of products in each category
  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const activeCategory = categories.find((c) => c.id === filters.category) || null;

  // Switch category from the mobile chips / category sheet (keeps the URL shareable)
  const handleCategorySelect = (catId) => {
    setFilters((prev) => ({ ...prev, category: catId, page: 1 }));
    // Each category has its own URL (task D6)
    const search = searchParams.get('search');
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    navigate(catId === 'all' ? `/shop${query}` : `/category/${encodeURIComponent(catId)}${query}`);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setFilters((prev) => ({ ...prev, search: query, page: 1 }));
    
    // Update URL query parameter
    const newParams = new URLSearchParams(searchParams);
    if (query) {
      newParams.set('search', query);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  // Filter and sort items
  const filteredProducts = products
    .filter((product) => {
      // 1. Search Query Filter (matches Name, Brand, SKU, UUID)
      const term = (filters.search || '').toLowerCase();
      const matchSearch = 
        !term || 
        product.name.toLowerCase().includes(term) ||
        (product.brand && product.brand.toLowerCase().includes(term)) ||
        (product.sku && product.sku.toLowerCase().includes(term)) ||
        (product.id && String(product.id).toLowerCase().includes(term));
      
      // 2. Category Filter
      const matchCategory = filters.category === 'all' || product.category === filters.category;
      
      // 3. Price Filter
      const activePrice = product.discountPrice || product.price;
      // An empty min / max box means "no limit" on that side
      const { min, max } = filters.priceRange;
      const matchPrice =
        (min === '' || min === null || activePrice >= Number(min)) &&
        (max === '' || max === null || activePrice <= Number(max));
      
      // 4. Rating Filter
      // Products without reviews yet still show unless a rating filter is active
      const matchRating = !filters.rating || (product.rating || 0) >= filters.rating;

      // 5. Collection Filter (from Homepage View All links)
      const matchCollection =
        filterParam === 'featured'
          ? Boolean(product.isFeatured)
          : filterParam === 'bestsellers'
          ? Boolean(product.isBestSeller)
          : filterParam === 'new'
          ? Boolean(product.isNewArrival)
          : true;

      return matchSearch && matchCategory && matchPrice && matchRating && matchCollection;
    })
    .sort((a, b) => {
      const priceA = a.discountPrice || a.price;
      const priceB = b.discountPrice || b.price;

      switch (filters.sortBy) {
        case 'price-low':
          return priceA - priceB;
        case 'price-high':
          return priceB - priceA;
        case 'popular':
          return (b.reviewsCount || 0) - (a.reviewsCount || 0);
        case 'latest':
        default:
          return (new Date(b.createdAt || 0)) - (new Date(a.createdAt || 0));
      }
    });

  // Pagination calculations (24 per page keeps crawl depth shallow)
  const itemsPerPage = 24;
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (filters.page - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Crawlable page links: /shop?page=2, /category/electronics?page=3 (page 1 has no parameter)
  const pageHref = (page) => {
    const params = new URLSearchParams();
    const search = searchParams.get('search');
    if (search) params.set('search', search);
    if (page > 1) params.set('page', String(page));
    const q = params.toString();
    return q ? `${basePath}?${q}` : basePath;
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      {/* Page Breadcrumb */}
      <Breadcrumb
        items={
          activeCategory
            ? [{ name: 'Shop', path: '/shop' }, { name: activeCategory.name, path: basePath }]
            : [{ name: 'Shop', path: '/shop' }]
        }
      />

      {/* Premium Shop Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl h-24 sm:h-36 md:h-52 flex items-center bg-slate-900 text-white sm:mb-4">
        <img
          src={
            activeCategory?.image
              ? (activeCategory.image.startsWith('/uploads/')
                  ? activeCategory.image.replace('/uploads/', '/storage/uploads/')
                  : activeCategory.image)
              : 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop&q=80'
          }
          alt={activeCategory ? `${activeCategory.name} collection` : 'Premium store catalog collections'}
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
        <div className="relative z-10 px-4 sm:px-6 md:px-12 text-left">
          <h1 className="text-xl sm:text-3xl md:text-5xl font-black tracking-tight mb-1 sm:mb-2 line-clamp-1">
            {activeCategory
              ? activeCategory.name
              : filterParam === 'featured'
              ? 'Featured Products'
              : filterParam === 'bestsellers'
              ? 'Best Sellers'
              : filterParam === 'new'
              ? 'New Arrivals'
              : 'Our Catalog'}
          </h1>
          <p className="text-[11px] sm:text-xs md:text-sm text-slate-300 max-w-md font-medium leading-relaxed line-clamp-2">
            {activeCategory
              ? activeCategory.description || `Browse all ${categoryCounts[activeCategory.id] || 0} products in ${activeCategory.name}.`
              : 'Browse and discover our handpicked collection of premium design products.'}
          </p>
        </div>
      </div>

      {/* Category Intro (SEO / editorial copy added from Admin) */}
      {activeCategory?.intro && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {activeCategory.intro}
        </div>
      )}

      {/* Mobile & tablet category switcher (desktop uses the sidebar) */}
      <CategoryChips
        categories={categories}
        selected={filters.category}
        onSelect={handleCategorySelect}
      />

      {/* Filter and Action Bar */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-3 sm:pb-4">
        <div className="text-left">
          <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-350">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            {activeCategory ? ` in ${activeCategory.name}` : ''}
          </p>
        </div>

        {/* Mobile Filter Button (only visible on mobile screens < 768px) */}
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="md:hidden shrink-0 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-350 hover:bg-slate-50 cursor-pointer shadow-xs"
        >
          <RiFilterLine className="w-3.5 h-3.5" />
          <span>Filters</span>
        </button>
      </div>

      {/* Two Column Grid: Left Sidebar on md (768px)+ screens, Product Grid on right */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8 mt-4">
        {/* Left Filter Sidebar */}
        <aside className="hidden md:block md:col-span-1 shop-filter-sidebar self-start sticky top-24">
          <FilterSidebar 
            filters={filters} 
            setFilters={setFilters} 
            onCategorySelect={handleCategorySelect}
            onSearchChange={handleSearchChange}
          />
        </aside>

        {/* Product Grid and Pagination */}
        <main className="md:col-span-3 flex flex-col gap-6">
          {paginatedProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                getHref={pageHref}
              />
            </>
          ) : !productsLoaded && products.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-12 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm font-medium text-slate-500">Loading products...</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-8">
              <EmptyState
                type="search"
                title="No items match your filters"
                message="Try adjusting your keywords, widening your price range, or selecting a different category to view more products."
                buttonText="Reset All Filters"
                buttonLink="#"
                onClick={() => {
                  setFilters({
                    search: '',
                    category: 'all',
                    priceRange: { min: 0, max: '' },
                    rating: 0,
                    sortBy: 'latest',
                    page: 1
                  });
                  setSearchParams({});
                }}
              />
            </div>
          )}
        </main>
      </div>

      <RelatedBlogsSection
        categoryId={activeCategory?.id || null}
        title={activeCategory ? `${activeCategory.name} Buying Guides` : 'Buying Guides & Tips'}
        subtitle="Practical UAE shopping guides from our journal"
        limit={3}
      />

      {/* Mobile Drawer Slide-Over (mobile screens < 768px) */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Overlay background */}
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs" 
            onClick={() => setMobileFiltersOpen(false)}
          />
          {/* Drawer container */}
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white dark:bg-slate-900 p-4 shadow-xl z-10 overflow-y-auto flex flex-col animate-slide-in">
            <FilterSidebar 
              filters={filters} 
              setFilters={setFilters} 
              onClose={() => setMobileFiltersOpen(false)} 
              onCategorySelect={(cat) => {
                handleCategorySelect(cat);
                setMobileFiltersOpen(false);
              }}
              onSearchChange={handleSearchChange}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;
