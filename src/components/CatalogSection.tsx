import { Heart, Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Product, ProductCategory } from '../types';
import { formatUsd } from '../utils/format';
import { FabricArtwork } from './FabricArtwork';

interface CatalogSectionProps {
  products: Product[];
  wishlist: string[];
  onOpenProduct: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Women Unstitched',
  'Formal & Festive',
  'Shawls & Dupattas',
  'Men Unstitched',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function CatalogSection({
  products,
  wishlist,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.fabric.toLowerCase().includes(query) ||
        product.colorway.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.priceUsd - b.priceUsd);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceUsd - a.priceUsd);
        break;
      case 'newest':
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section
      id="collection"
      className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#F4F1EA]/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs tracking-[0.12em] text-[#C8A96B]">Curated Catalog</p>
          <h2 className="font-display headline-balance mt-2 text-[clamp(2rem,3.4vw,2.9rem)] font-normal leading-tight text-[#F4F1EA]">
            Unstitched & Traditional Editions
          </h2>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E988E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fabric, color, or title"
              aria-label="Search collection"
              className="h-10 w-full border border-[#F4F1EA]/14 bg-[#111114] pl-9 pr-8 text-sm text-[#F4F1EA] placeholder:text-[#9E988E]/80 focus:border-[#C8A96B] focus:outline-none sm:w-64"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9E988E] hover:text-[#F4F1EA]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-10 border border-[#F4F1EA]/14 bg-[#111114] px-3 pr-8 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`whitespace-nowrap border-b pb-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B] ${
                  active
                    ? 'border-[#C8A96B] font-medium text-[#F4F1EA]'
                    : 'border-transparent text-[#9E988E] hover:text-[#F4F1EA]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
        <p className="text-xs tabular-nums text-[#9E988E]">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'edition' : 'editions'}
        </p>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 border border-[#F4F1EA]/10 bg-[#111114] px-6 py-16 text-center">
          <p className="font-display text-2xl text-[#F4F1EA]">No matching garments found</p>
          <p className="mt-2 text-sm text-[#9E988E]">
            Try clearing your search term or exploring another fabric category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 border border-[#C8A96B]/60 px-6 py-2.5 text-xs font-medium tracking-wide text-[#F4F1EA] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const saved = wishlist.includes(product.id);
            const outOfStock = product.stock <= 0;

            return (
              <article
                key={product.id}
                className="group flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Uniform 3:4 Editorial Image Frame */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#111114]">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    aria-label={`View ${product.title}`}
                    className="block h-full w-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B]"
                  >
                    <FabricArtwork
                      src={product.imageUrl}
                      alt={product.title}
                      swatchPattern={product.swatchPattern}
                      fabricLabel={product.fabric}
                      yardageLabel={product.yardage}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Wishlist Toggle */}
                  <button
                    type="button"
                    aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
                    aria-pressed={saved}
                    onClick={() => onToggleWishlist(product.id)}
                    className={`absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center bg-[#09090B]/70 backdrop-blur-sm transition-colors hover:bg-[#09090B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B] ${
                      saved ? 'text-[#C8A96B]' : 'text-[#F4F1EA]/85 hover:text-[#C8A96B]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>

                  {/* Quiet Quick Add Overlay Bar */}
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => onAddToCart(product.id)}
                    className="absolute inset-x-0 bottom-0 flex min-h-[42px] items-center justify-center gap-2 bg-[#09090B]/88 px-4 text-xs font-medium tracking-wide text-[#F4F1EA] backdrop-blur-sm transition-all duration-200 hover:bg-[#C8A96B] hover:text-[#09090B] disabled:cursor-not-allowed disabled:text-[#9E988E] md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
                  >
                    {outOfStock ? (
                      <span>Out of Stock</span>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Quick Add to Bag</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Unboxed Card Details */}
                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#9E988E]">
                    <span>{product.pieceCount}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{product.yardage}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="mt-1.5 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B]"
                  >
                    <h3 className="text-[16px] font-medium leading-snug text-[#F4F1EA] transition-colors group-hover:text-[#C8A96B]">
                      {product.title}
                    </h3>
                  </button>

                  <p className="mt-0.5 text-xs text-[#9E988E]/90">{product.colorway}</p>

                  <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
                    <div className="flex items-baseline gap-2.5 tabular-nums">
                      <span className="text-[15px] font-medium text-[#F4F1EA]">
                        {formatUsd(product.priceUsd)}
                      </span>
                      {product.compareAtPriceUsd &&
                      product.compareAtPriceUsd > product.priceUsd ? (
                        <span className="text-xs text-[#9E988E] line-through">
                          {formatUsd(product.compareAtPriceUsd)}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs text-[#9E988E]">
                      {outOfStock
                        ? 'Sold out'
                        : product.stock <= 5
                        ? `${product.stock} left`
                        : 'In stock'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
