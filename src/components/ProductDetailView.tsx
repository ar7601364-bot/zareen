import { ArrowLeft, ChevronDown, Heart, Minus, Plus, Truck } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types';
import { formatUsd } from '../utils/format';
import { FabricArtwork } from './FabricArtwork';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  isWishlisted: boolean;
  onBack: () => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onBuyNow: (productId: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  isWishlisted,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onOpenProduct,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [careOpen, setCareOpen] = useState(false);

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 md:px-8 md:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs tracking-wide text-[#9E988E] transition-colors hover:text-[#F4F1EA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Collection</span>
      </button>

      {/* Main Sticky Split Layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] overflow-hidden bg-[#111114] lg:sticky lg:top-24">
            <FabricArtwork
              src={product.imageUrl}
              alt={product.title}
              swatchPattern={product.swatchPattern}
              fabricLabel={product.fabric}
              yardageLabel={product.yardage}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="flex flex-col lg:col-span-6 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8A96B]">
            <span>{product.category}</span>
            <span aria-hidden="true" className="text-[#9E988E]">·</span>
            <span className="text-[#9E988E]">{product.pieceCount}</span>
          </div>

          <h1 className="font-display headline-balance mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-tight text-[#F4F1EA]">
            {product.title}
          </h1>

          <div className="mt-4 flex items-baseline gap-3 tabular-nums">
            <span className="text-2xl font-medium text-[#F4F1EA]">
              {formatUsd(product.priceUsd)}
            </span>
            {product.compareAtPriceUsd &&
            product.compareAtPriceUsd > product.priceUsd ? (
              <span className="text-sm text-[#9E988E] line-through">
                {formatUsd(product.compareAtPriceUsd)}
              </span>
            ) : null}
            <span className="ml-auto text-xs text-[#9E988E]">
              {outOfStock ? 'Out of stock' : `${product.stock} pieces available`}
            </span>
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-[#F4F1EA]/80">
            {product.description}
          </p>

          {/* Textile Specifications */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#F4F1EA]/10 py-5 text-sm">
            <div>
              <dt className="text-xs text-[#9E988E]">Fabric Composition</dt>
              <dd className="mt-1 text-[#F4F1EA]">{product.fabric}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9E988E]">Unstitched Cut</dt>
              <dd className="mt-1 tabular-nums text-[#F4F1EA]">{product.yardage}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9E988E]">Colorway</dt>
              <dd className="mt-1 text-[#F4F1EA]">{product.colorway}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9E988E]">Format</dt>
              <dd className="mt-1 text-[#F4F1EA]">{product.pieceCount}</dd>
            </div>
          </dl>

          {/* Quantity & Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 w-32 items-center justify-between border border-[#F4F1EA]/18 bg-[#111114] px-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || outOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex h-8 w-8 items-center justify-center text-[#F4F1EA] transition-colors hover:text-[#C8A96B] disabled:opacity-35"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-medium tabular-nums text-[#F4F1EA]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock || outOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="inline-flex h-8 w-8 items-center justify-center text-[#F4F1EA] transition-colors hover:text-[#C8A96B] disabled:opacity-35"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product.id, quantity)}
              className="h-12 flex-1 bg-[#C8A96B] px-6 text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87] disabled:cursor-not-allowed disabled:bg-[#232329] disabled:text-[#9E988E]"
            >
              {outOfStock
                ? 'Out of Stock'
                : `Add to Bag · ${formatUsd(product.priceUsd * quantity)}`}
            </button>

            <button
              type="button"
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={isWishlisted}
              onClick={() => onToggleWishlist(product.id)}
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center border transition-colors ${
                isWishlisted
                  ? 'border-[#C8A96B] bg-[#C8A96B]/12 text-[#C8A96B]'
                  : 'border-[#F4F1EA]/18 text-[#F4F1EA] hover:border-[#C8A96B] hover:text-[#C8A96B]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {!outOfStock ? (
            <button
              type="button"
              onClick={() => onBuyNow(product.id, quantity)}
              className="mt-3 h-11 w-full border border-[#F4F1EA]/18 bg-transparent text-xs font-medium tracking-[0.05em] text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
            >
              Buy Now with Cash on Delivery
            </button>
          ) : null}

          {/* Delivery Note */}
          <div className="mt-6 flex items-start gap-3 text-xs leading-relaxed text-[#9E988E]">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96B]" aria-hidden="true" />
            <p>
              Cash on Delivery available nationwide. Complimentary express shipping on
              orders over $150 USD. Use code <span className="text-[#F4F1EA]">WELCOME15</span> at
              checkout for 15% off orders over $75.
            </p>
          </div>

          {/* Care Accordion */}
          <div className="mt-6 border-t border-[#F4F1EA]/10">
            <button
              type="button"
              aria-expanded={careOpen}
              onClick={() => setCareOpen((prev) => !prev)}
              className="flex w-full items-center justify-between py-4 text-left text-sm text-[#F4F1EA]"
            >
              <span>Care & Storage Instructions</span>
              <ChevronDown
                className={`h-4 w-4 text-[#9E988E] transition-transform duration-200 ${
                  careOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {careOpen ? (
              <p className="pb-5 text-sm leading-relaxed text-[#9E988E]">
                {product.careNote}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {relatedProducts.length > 0 ? (
        <section className="mt-24 border-t border-[#F4F1EA]/10 pt-14">
          <h2 className="font-display text-3xl font-normal text-[#F4F1EA]">
            Pairings & Editions
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenProduct(item.id)}
                className="group text-left"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#111114]">
                  <FabricArtwork
                    src={item.imageUrl}
                    alt={item.title}
                    swatchPattern={item.swatchPattern}
                    fabricLabel={item.fabric}
                    yardageLabel={item.yardage}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-xs text-[#9E988E]">
                  {item.pieceCount} · {item.yardage}
                </p>
                <p className="mt-1 text-base font-medium text-[#F4F1EA] group-hover:text-[#C8A96B]">
                  {item.title}
                </p>
                <p className="mt-1 text-sm tabular-nums text-[#F4F1EA]/85">
                  {formatUsd(item.priceUsd)}
                </p>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
