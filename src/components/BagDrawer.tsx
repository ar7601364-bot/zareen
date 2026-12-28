import { ArrowLeft, CheckCircle2, Mail, Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { AppliedCouponResult } from '../store/useStore';
import {
  FREE_SHIPPING_THRESHOLD_USD,
  type Order,
  type Product,
  type ShippingAddress,
  type UserProfile,
} from '../types';
import { formatUsd } from '../utils/format';
import { FabricArtwork } from './FabricArtwork';

interface BagDrawerProps {
  open: boolean;
  cartEntries: { item: { productId: string; quantity: number }; product: Product; lineTotal: number }[];
  subtotalUsd: number;
  discountUsd: number;
  shippingUsd: number;
  totalUsd: number;
  appliedCouponState: AppliedCouponResult;
  user: UserProfile | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onApplyCoupon: (code: string) => string | null;
  onRemoveCoupon: () => void;
  onPlaceOrder: (address: ShippingAddress, customerEmail: string) => Order | null;
  onEmailReceipt?: (order: Order) => void;
  onViewOrderHistory: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmation';

export function BagDrawer({
  open,
  cartEntries,
  subtotalUsd,
  discountUsd,
  shippingUsd,
  totalUsd,
  appliedCouponState,
  user,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onRemoveCoupon,
  onPlaceOrder,
  onEmailReceipt,
  onViewOrderHistory,
}: BagDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [email, setEmail] = useState(user?.email ?? '');
  const [fullName, setFullName] = useState(user?.defaultAddress?.fullName ?? user?.name ?? '');
  const [phone, setPhone] = useState(user?.defaultAddress?.phone ?? '');
  const [street, setStreet] = useState(user?.defaultAddress?.street ?? '');
  const [city, setCity] = useState(user?.defaultAddress?.city ?? '');
  const [postalCode, setPostalCode] = useState(user?.defaultAddress?.postalCode ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setEmail((prev) => prev || user?.email || '');
      setFullName((prev) => prev || user?.defaultAddress?.fullName || user?.name || '');
      setPhone((prev) => prev || user?.defaultAddress?.phone || '');
      setStreet((prev) => prev || user?.defaultAddress?.street || '');
      setCity((prev) => prev || user?.defaultAddress?.city || '');
      setPostalCode((prev) => prev || user?.defaultAddress?.postalCode || '');
    } else if (step === 'confirmation') {
      setStep('bag');
      setConfirmedOrder(null);
    }
  }, [open, user, step]);

  if (!open) return null;

  const discountedSubtotal = Math.max(0, subtotalUsd - discountUsd);
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_USD - discountedSubtotal
  );

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = onApplyCoupon(couponInput);
    if (err) {
      setCouponError(err);
    } else {
      setCouponError(null);
      setCouponInput('');
    }
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !street.trim() || !city.trim() || !postalCode.trim()) {
      setFormError('Please fill in all Cash on Delivery shipping fields.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    setFormError(null);

    const created = onPlaceOrder(
      {
        fullName: fullName.trim(),
        phone: phone.trim(),
        street: street.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
      },
      email.trim() || user?.email || 'guest@zareen.store'
    );
    if (created) {
      setConfirmedOrder(created);
      setStep('confirmation');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/72 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#F4F1EA]/12 bg-[#0E0E11] text-[#F4F1EA]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F4F1EA]/10 px-6 py-5">
          <div className="flex items-center gap-3">
            {step === 'checkout' ? (
              <button
                type="button"
                aria-label="Back to bag"
                onClick={() => setStep('bag')}
                className="text-[#9E988E] transition-colors hover:text-[#F4F1EA]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : null}
            <h2 className="font-display text-2xl font-normal">
              {step === 'bag'
                ? 'Shopping Bag'
                : step === 'checkout'
                ? 'Cash on Delivery'
                : 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center text-[#9E988E] transition-colors hover:text-[#F4F1EA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmation' && confirmedOrder ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
            <div className="border border-[#C8A96B]/35 bg-[#151519] p-6">
              <div className="flex items-center gap-3 text-[#C8A96B]">
                <CheckCircle2 className="h-6 w-6 shrink-0" />
                <div>
                  <p className="text-xs tracking-wide text-[#9E988E]">
                    Preparing Shipment
                  </p>
                  <p className="font-display text-xl text-[#F4F1EA] tabular-nums">
                    Order #{confirmedOrder.orderNumber} Confirmed
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#9E988E]">
                Pay <span className="tabular-nums text-[#F4F1EA]">{formatUsd(confirmedOrder.totalUsd)}</span> in
                cash upon delivery to{' '}
                <span className="text-[#F4F1EA]">{confirmedOrder.shippingAddress.fullName}</span>{' '}
                ({confirmedOrder.shippingAddress.city}).
              </p>

              <div className="mt-5 space-y-2 border-t border-[#F4F1EA]/10 pt-4 text-xs">
                {confirmedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-3">
                    <span className="truncate text-[#F4F1EA]/85">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="shrink-0 tabular-nums text-[#F4F1EA]">
                      {formatUsd(item.priceUsd * item.quantity)}
                    </span>
                  </div>
                ))}
                {confirmedOrder.discountUsd > 0 ? (
                  <div className="flex justify-between text-[#6EE7B7]">
                    <span>Discount ({confirmedOrder.couponCode})</span>
                    <span className="tabular-nums">−{formatUsd(confirmedOrder.discountUsd)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-[#F4F1EA]/10 pt-2 text-sm font-medium text-[#F4F1EA]">
                  <span>Total Due (COD)</span>
                  <span className="tabular-nums">{formatUsd(confirmedOrder.totalUsd)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {onEmailReceipt ? (
                <button
                  type="button"
                  onClick={() => {
                    const orderToEmail = confirmedOrder;
                    onClose();
                    onEmailReceipt(orderToEmail);
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 border border-[#C8A96B]/55 text-xs font-medium tracking-[0.04em] text-[#C8A96B] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email Receipt via Gmail</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrderHistory();
                }}
                className="h-12 bg-[#C8A96B] text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
              >
                View Order History
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 border border-[#F4F1EA]/16 text-xs text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : step === 'checkout' ? (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex flex-1 flex-col overflow-y-auto px-6 py-6"
          >
            <p className="text-xs leading-relaxed text-[#9E988E]">
              Enter your delivery address below. No card required—settle the exact total in
              USD cash when your unstitched ensemble arrives.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="cod-name" className="block text-xs text-[#9E988E]">
                  Full Name
                </label>
                <input
                  id="cod-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ayesha Rehman"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cod-phone" className="block text-xs text-[#9E988E]">
                    Phone Number
                  </label>
                  <input
                    id="cod-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 019 2834"
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cod-email" className="block text-xs text-[#9E988E]">
                    Email (for order history)
                  </label>
                  <input
                    id="cod-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cod-street" className="block text-xs text-[#9E988E]">
                  Street Address
                </label>
                <input
                  id="cod-street"
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House / Street / Apartment"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cod-city" className="block text-xs text-[#9E988E]">
                    City
                  </label>
                  <input
                    id="cod-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cod-postal" className="block text-xs text-[#9E988E]">
                    Postal Code
                  </label>
                  <input
                    id="cod-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10013"
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#141418] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {formError ? (
              <p role="alert" className="mt-4 text-xs text-[#FCA5A5]">
                {formError}
              </p>
            ) : null}

            {/* Summary Footer */}
            <div className="mt-auto border-t border-[#F4F1EA]/10 pt-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#9E988E]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#F4F1EA]">{formatUsd(subtotalUsd)}</span>
                </div>
                {discountUsd > 0 ? (
                  <div className="flex justify-between text-[#6EE7B7]">
                    <span>Coupon ({appliedCouponState.coupon?.code})</span>
                    <span className="tabular-nums">−{formatUsd(discountUsd)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#9E988E]">
                  <span>Shipping</span>
                  <span className="tabular-nums text-[#F4F1EA]">
                    {shippingUsd === 0 ? 'Complimentary' : formatUsd(shippingUsd)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#F4F1EA]/10 pt-3 text-base font-medium text-[#F4F1EA]">
                  <span>Cash Due on Delivery</span>
                  <span className="tabular-nums">{formatUsd(totalUsd)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 h-12 w-full bg-[#C8A96B] text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
              >
                Place Cash on Delivery Order
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Empty State vs Line Items */}
            {cartEntries.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <p className="font-display text-2xl text-[#F4F1EA]">Your bag is empty</p>
                <p className="mt-2 max-w-xs text-sm text-[#9E988E]">
                  Explore our unstitched three-piece ensembles, Jamawar shawls, and men&apos;s
                  cotton suiting.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 border border-[#C8A96B]/60 px-6 py-2.5 text-xs font-medium tracking-wide text-[#F4F1EA] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
                >
                  Browse Collection
                </button>
              </div>
            ) : (
              <>
                {/* Free shipping threshold bar */}
                <div className="border-b border-[#F4F1EA]/8 bg-[#121216] px-6 py-3 text-xs text-[#9E988E]">
                  {remainingForFreeShipping === 0 ? (
                    <span className="text-[#C8A96B]">
                      Your order qualifies for complimentary shipping.
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <span className="tabular-nums text-[#F4F1EA]">
                        {formatUsd(remainingForFreeShipping)}
                      </span>{' '}
                      more for complimentary shipping.
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <ul className="divide-y divide-[#F4F1EA]/8">
                    {cartEntries.map(({ item, product, lineTotal }) => (
                      <li key={product.id} className="flex gap-4 py-4">
                        <div className="h-24 w-18 shrink-0 overflow-hidden bg-[#141418]">
                          <FabricArtwork
                            src={product.imageUrl}
                            alt={product.title}
                            swatchPattern={product.swatchPattern}
                            fabricLabel={product.fabric}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-medium text-[#F4F1EA]">
                              {product.title}
                            </p>
                            <button
                              type="button"
                              aria-label={`Remove ${product.title}`}
                              onClick={() => onRemoveItem(product.id)}
                              className="shrink-0 text-[#9E988E] transition-colors hover:text-[#FCA5A5]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#9E988E]">
                            {product.pieceCount} · {formatUsd(product.priceUsd)}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="inline-flex h-8 items-center border border-[#F4F1EA]/15 bg-[#141418]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => onUpdateQuantity(product.id, item.quantity - 1)}
                                className="px-2.5 text-[#F4F1EA] hover:text-[#C8A96B]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[24px] text-center text-xs tabular-nums text-[#F4F1EA]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={item.quantity >= product.stock}
                                onClick={() => onUpdateQuantity(product.id, item.quantity + 1)}
                                className="px-2.5 text-[#F4F1EA] hover:text-[#C8A96B] disabled:opacity-35"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-medium tabular-nums text-[#F4F1EA]">
                              {formatUsd(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Coupon & Totals Footer */}
                <div className="border-t border-[#F4F1EA]/10 bg-[#0B0B0E] px-6 py-5">
                  {appliedCouponState.coupon ? (
                    <div className="mb-4 flex items-center justify-between border border-[#C8A96B]/35 bg-[#C8A96B]/8 px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 text-[#F4F1EA]">
                        <Tag className="h-3.5 w-3.5 text-[#C8A96B]" />
                        <span>
                          {appliedCouponState.coupon.code} applied (−{formatUsd(discountUsd)})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={onRemoveCoupon}
                        className="text-[#9E988E] hover:text-[#F4F1EA]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCouponSubmit} className="mb-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value);
                            setCouponError(null);
                          }}
                          placeholder="Discount code (e.g. WELCOME15)"
                          aria-label="Discount coupon code"
                          className="h-9 flex-1 border border-[#F4F1EA]/14 bg-[#141418] px-3 text-xs uppercase tracking-wider text-[#F4F1EA] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#9E988E]/80 focus:border-[#C8A96B] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-9 whitespace-nowrap border border-[#F4F1EA]/20 px-4 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError || appliedCouponState.error ? (
                        <p className="mt-1.5 text-xs text-[#FCA5A5]">
                          {couponError || appliedCouponState.error}
                        </p>
                      ) : null}
                    </form>
                  )}

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#9E988E]">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-[#F4F1EA]">
                        {formatUsd(subtotalUsd)}
                      </span>
                    </div>
                    {discountUsd > 0 ? (
                      <div className="flex justify-between text-[#6EE7B7]">
                        <span>Discount</span>
                        <span className="tabular-nums">−{formatUsd(discountUsd)}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-[#9E988E]">
                      <span>Shipping</span>
                      <span className="tabular-nums text-[#F4F1EA]">
                        {shippingUsd === 0 ? 'Complimentary' : formatUsd(shippingUsd)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F4F1EA]/10 pt-3 text-base font-medium text-[#F4F1EA]">
                      <span>Total (USD)</span>
                      <span className="tabular-nums">{formatUsd(totalUsd)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-5 h-12 w-full bg-[#C8A96B] text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
                  >
                    Proceed to COD Checkout
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
