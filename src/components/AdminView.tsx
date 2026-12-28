import type { User } from 'firebase/auth';
import { Edit3, Mail, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import type { GmailDraft } from '../services/gmailApi';
import {
  ORDER_STATUS_LABELS,
  type Coupon,
  type CouponType,
  type Order,
  type OrderStatus,
  type Product,
  type ProductCategory,
} from '../types';
import { formatShortDate, formatUsd } from '../utils/format';
import { FabricArtwork } from './FabricArtwork';
import { GmailPanel } from './GmailPanel';

interface AdminViewProps {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  onSaveProduct: (input: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onSaveCoupon: (coupon: Omit<Coupon, 'createdAt'>) => void;
  onToggleCouponActive: (code: string) => void;
  onDeleteCoupon: (code: string) => void;
  isCheckingGmailAuth: boolean;
  needsGmailAuth: boolean;
  googleUser: User | null;
  gmailAccessToken: string | null;
  isSigningInGmail: boolean;
  gmailAuthNotice: string | null;
  pendingDraft: GmailDraft | null;
  initialTab?: 'products' | 'orders' | 'coupons' | 'gmail';
  onConsumeDraft: () => void;
  onGmailSignIn: () => void;
  onGmailSignOut: () => void;
  onGmailSessionExpired: (message: string) => void;
  onQueueOrderEmail: (draft: GmailDraft) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

type AdminTab = 'products' | 'orders' | 'coupons' | 'gmail';

const CATEGORY_OPTIONS: ProductCategory[] = [
  'Women Unstitched',
  'Formal & Festive',
  'Shawls & Dupattas',
  'Men Unstitched',
];

const SWATCH_OPTIONS: NonNullable<Product['swatchPattern']>[] = [
  'obsidian',
  'champagne',
  'emerald',
  'oxblood',
  'charcoal',
  'indigo',
];

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

const STATUS_TEXT_COLOR: Record<OrderStatus, string> = {
  pending: 'text-[#FCD34D]',
  confirmed: 'text-[#C8A96B]',
  shipped: 'text-[#93C5FD]',
  delivered: 'text-[#6EE7B7]',
  cancelled: 'text-[#FCA5A5]',
};

export function AdminView({
  products,
  orders,
  coupons,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveCoupon,
  onToggleCouponActive,
  onDeleteCoupon,
  isCheckingGmailAuth,
  needsGmailAuth,
  googleUser,
  gmailAccessToken,
  isSigningInGmail,
  gmailAuthNotice,
  pendingDraft,
  initialTab = 'products',
  onConsumeDraft,
  onGmailSignIn,
  onGmailSignOut,
  onGmailSessionExpired,
  onQueueOrderEmail,
  onNotify,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Product Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Women Unstitched');
  const [fabric, setFabric] = useState('');
  const [pieceCount, setPieceCount] = useState('3-Piece Unstitched');
  const [yardage, setYardage] = useState('7.5 yd total');
  const [colorway, setColorway] = useState('');
  const [priceUsd, setPriceUsd] = useState('120');
  const [compareAtPriceUsd, setCompareAtPriceUsd] = useState('');
  const [stock, setStock] = useState('12');
  const [featured, setFeatured] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [swatchPattern, setSwatchPattern] =
    useState<NonNullable<Product['swatchPattern']>>('obsidian');
  const [description, setDescription] = useState('');
  const [careNote, setCareNote] = useState('Dry clean only. Store wrapped in muslin.');
  const [productError, setProductError] = useState<string | null>(null);

  // Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<CouponType>('percent');
  const [couponValue, setCouponValue] = useState('15');
  const [couponMinOrder, setCouponMinOrder] = useState('50');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.totalUsd, 0);
    const openOrders = orders.filter(
      (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'shipped'
    ).length;
    const activeCoupons = coupons.filter((c) => c.active).length;
    return { revenue, openOrders, totalProducts: products.length, activeCoupons };
  }, [orders, products.length, coupons]);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setTitle('');
    setCategory('Women Unstitched');
    setFabric('');
    setPieceCount('3-Piece Unstitched');
    setYardage('7.5 yd total');
    setColorway('');
    setPriceUsd('120');
    setCompareAtPriceUsd('');
    setStock('12');
    setFeatured(true);
    setImageUrl('');
    setSwatchPattern('obsidian');
    setDescription('');
    setCareNote('Dry clean only. Store wrapped in muslin.');
    setProductError(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setCategory(product.category);
    setFabric(product.fabric);
    setPieceCount(product.pieceCount);
    setYardage(product.yardage);
    setColorway(product.colorway);
    setPriceUsd(String(product.priceUsd));
    setCompareAtPriceUsd(product.compareAtPriceUsd ? String(product.compareAtPriceUsd) : '');
    setStock(String(product.stock));
    setFeatured(product.featured);
    setImageUrl(product.imageUrl ?? '');
    setSwatchPattern(product.swatchPattern ?? 'obsidian');
    setDescription(product.description);
    setCareNote(product.careNote);
    setProductError(null);
    setProductModalOpen(true);
  };

  const handleProductSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(priceUsd);
    const parsedCompare = compareAtPriceUsd.trim() ? Number(compareAtPriceUsd) : undefined;
    const parsedStock = Math.max(0, Math.floor(Number(stock)));

    if (!title.trim() || !fabric.trim() || !colorway.trim()) {
      setProductError('Title, fabric composition, and colorway are required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setProductError('Price must be a positive USD amount.');
      return;
    }
    if (parsedCompare !== undefined && (!Number.isFinite(parsedCompare) || parsedCompare <= 0)) {
      setProductError('Compare-at price must be a positive USD amount.');
      return;
    }

    onSaveProduct({
      id: editingProduct?.id,
      title: title.trim(),
      category,
      fabric: fabric.trim(),
      pieceCount: pieceCount.trim() || '3-Piece Unstitched',
      yardage: yardage.trim() || '7.5 yd total',
      colorway: colorway.trim(),
      priceUsd: parsedPrice,
      compareAtPriceUsd: parsedCompare,
      stock: Number.isFinite(parsedStock) ? parsedStock : 0,
      featured,
      imageUrl: imageUrl.trim() || undefined,
      swatchPattern,
      description:
        description.trim() ||
        'Crafted from small-batch natural fibers and cut to generous unstitched yardage.',
      careNote: careNote.trim() || 'Dry clean recommended.',
    });
    setProductModalOpen(false);
  };

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const parsedVal = Number(couponValue);
    const parsedMin = Math.max(0, Number(couponMinOrder) || 0);

    if (cleanCode.length < 3) {
      setCouponError('Coupon code must be at least 3 letters or numbers.');
      return;
    }
    if (!Number.isFinite(parsedVal) || parsedVal <= 0) {
      setCouponError('Discount value must be greater than zero.');
      return;
    }
    if (couponType === 'percent' && parsedVal > 90) {
      setCouponError('Percentage discounts cannot exceed 90%.');
      return;
    }

    setCouponError(null);
    onSaveCoupon({
      code: cleanCode,
      type: couponType,
      value: parsedVal,
      minOrderUsd: parsedMin,
      active: true,
      description:
        couponDesc.trim() ||
        (couponType === 'percent'
          ? `${parsedVal}% off orders over $${parsedMin}`
          : `$${parsedVal} off orders over $${parsedMin}`),
    });
    setCouponCode('');
    setCouponDesc('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-12 md:px-8 md:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#F4F1EA]/10 pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs tracking-[0.12em] text-[#C8A96B]">Merchant Console</p>
          <h1 className="font-display mt-2 text-[clamp(2rem,3.4vw,3rem)] font-normal text-[#F4F1EA]">
            Store Administration
          </h1>
        </div>
        {activeTab === 'products' ? (
          <button
            type="button"
            onClick={openCreateProduct}
            className="inline-flex h-11 items-center gap-2 whitespace-nowrap bg-[#C8A96B] px-5 text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        ) : null}
      </div>

      {/* 4-Column KPI Strip */}
      <div className="mt-8 grid grid-cols-2 gap-px border border-[#F4F1EA]/10 bg-[#F4F1EA]/10 lg:grid-cols-4">
        {[
          { label: 'Total Revenue', value: formatUsd(metrics.revenue) },
          { label: 'Open Orders', value: String(metrics.openOrders) },
          { label: 'Catalog Editions', value: String(metrics.totalProducts) },
          { label: 'Active Coupons', value: String(metrics.activeCoupons) },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#111114] px-5 py-5">
            <p className="text-xs text-[#9E988E]">{kpi.label}</p>
            <p className="font-display mt-2 text-3xl tabular-nums text-[#F4F1EA]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin tabs"
        className="mt-9 flex items-center gap-7 border-b border-[#F4F1EA]/10"
      >
        {(
          [
            { id: 'products', label: `Products (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'coupons', label: `Coupons (${coupons.length})` },
            { id: 'gmail', label: googleUser ? 'Gmail (Connected)' : 'Gmail' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b pb-3 text-sm tabular-nums transition-colors ${
                active
                  ? 'border-[#C8A96B] font-medium text-[#F4F1EA]'
                  : 'border-transparent text-[#9E988E] hover:text-[#F4F1EA]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Products Manager */}
      {activeTab === 'products' ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#F4F1EA]/12 text-xs text-[#9E988E]">
                <th className="py-3.5 pr-4 font-medium">Ensemble</th>
                <th className="py-3.5 pr-4 font-medium">Category</th>
                <th className="py-3.5 pr-4 font-medium">Yardage</th>
                <th className="py-3.5 pr-4 font-medium">Price</th>
                <th className="py-3.5 pr-4 font-medium">Stock</th>
                <th className="py-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]/8">
              {products.map((product) => (
                <tr key={product.id} className="align-middle">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3.5">
                      <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#18181D]">
                        <FabricArtwork
                          src={product.imageUrl}
                          alt={product.title}
                          swatchPattern={product.swatchPattern}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F4F1EA]">
                          {product.title}
                        </p>
                        <p className="truncate text-xs text-[#9E988E]">
                          {product.fabric} · {product.colorway}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-xs text-[#F4F1EA]/80">{product.category}</td>
                  <td className="py-4 pr-4 text-xs tabular-nums text-[#9E988E]">
                    {product.yardage}
                  </td>
                  <td className="py-4 pr-4 tabular-nums text-[#F4F1EA]">
                    {formatUsd(product.priceUsd)}
                  </td>
                  <td className="py-4 pr-4 tabular-nums">
                    <span
                      className={
                        product.stock === 0
                          ? 'text-[#FCA5A5]'
                          : product.stock <= 5
                          ? 'text-[#FCD34D]'
                          : 'text-[#F4F1EA]/85'
                      }
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[#FCA5A5] hover:underline"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[#9E988E] hover:text-[#F4F1EA]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${product.title}`}
                          onClick={() => openEditProduct(product)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#F4F1EA]/14 text-[#9E988E] hover:border-[#C8A96B] hover:text-[#C8A96B]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${product.title}`}
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#F4F1EA]/14 text-[#9E988E] hover:border-[#FCA5A5] hover:text-[#FCA5A5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'orders' ? (
        /* Orders Manager */
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="border border-[#F4F1EA]/10 bg-[#111114] px-6 py-12 text-center text-sm text-[#9E988E]">
              No orders recorded yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="border border-[#F4F1EA]/10 bg-[#111114] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-display text-xl tabular-nums text-[#F4F1EA]">
                        #{order.orderNumber}
                      </p>
                      <span className={`text-xs font-medium ${STATUS_TEXT_COLOR[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9E988E]">
                      {formatShortDate(order.createdAt)} · {order.shippingAddress.fullName} ·{' '}
                      {order.shippingAddress.phone}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9E988E]">
                      {order.shippingAddress.street}, {order.shippingAddress.city}{' '}
                      {order.shippingAddress.postalCode}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-right">
                      <p className="text-base font-medium tabular-nums text-[#F4F1EA]">
                        {formatUsd(order.totalUsd)}
                      </p>
                      <p className="text-xs text-[#9E988E]">
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)} items · COD
                      </p>
                    </div>

                    <select
                      aria-label={`Update status for order ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="h-9 border border-[#F4F1EA]/18 bg-[#0D0D10] px-3 text-xs text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        const lines = order.items
                          .map((i) => `- ${i.quantity} × ${i.title} (${formatUsd(i.priceUsd)})`)
                          .join('\n');
                        onQueueOrderEmail({
                          to: order.userEmail,
                          subject: `Zareen Order #${order.orderNumber} — ${ORDER_STATUS_LABELS[order.status]}`,
                          body: `Assalam-o-Alaikum ${order.shippingAddress.fullName},\n\nYour Zareen order #${order.orderNumber} is currently: ${ORDER_STATUS_LABELS[order.status]}.\n\nItems:\n${lines}\n\nTotal Due (Cash on Delivery): ${formatUsd(order.totalUsd)}\nShipping to: ${order.shippingAddress.street}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}\n\nThank you for shopping with Zareen.`,
                        });
                        setActiveTab('gmail');
                      }}
                      className="inline-flex h-9 items-center gap-1.5 border border-[#C8A96B]/45 px-3 text-xs text-[#C8A96B] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email Customer</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-[#F4F1EA]/8 pt-3 text-xs text-[#9E988E]">
                  {order.items.map((item) => (
                    <span key={`${order.id}-${item.productId}`}>
                      {item.quantity} × {item.title} ({formatUsd(item.priceUsd)})
                    </span>
                  ))}
                  {order.couponCode ? (
                    <span className="text-[#6EE7B7]">
                      Coupon: {order.couponCode} (−{formatUsd(order.discountUsd)})
                    </span>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === 'gmail' ? (
        <GmailPanel
          isCheckingAuth={isCheckingGmailAuth}
          needsAuth={needsGmailAuth}
          googleUser={googleUser}
          accessToken={gmailAccessToken}
          isSigningIn={isSigningInGmail}
          authNotice={gmailAuthNotice}
          initialDraft={pendingDraft}
          onConsumeDraft={onConsumeDraft}
          onSignIn={onGmailSignIn}
          onSignOut={onGmailSignOut}
          onSessionExpired={onGmailSessionExpired}
          onNotify={onNotify}
        />
      ) : (
        /* Coupons Manager */
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleCouponSubmit}
            className="border border-[#F4F1EA]/10 bg-[#111114] p-6 lg:col-span-5"
          >
            <h2 className="font-display text-2xl font-normal text-[#F4F1EA]">
              Create Coupon
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="cp-code" className="block text-xs text-[#9E988E]">
                  Coupon Code
                </label>
                <input
                  id="cp-code"
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="EID20"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm uppercase tracking-wider text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cp-type" className="block text-xs text-[#9E988E]">
                    Discount Type
                  </label>
                  <select
                    id="cp-type"
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as CouponType)}
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed USD ($)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cp-val" className="block text-xs text-[#9E988E]">
                    {couponType === 'percent' ? 'Percent Off' : 'Amount Off ($)'}
                  </label>
                  <input
                    id="cp-val"
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cp-min" className="block text-xs text-[#9E988E]">
                  Minimum Order (USD)
                </label>
                <input
                  id="cp-min"
                  type="number"
                  min="0"
                  step="any"
                  value={couponMinOrder}
                  onChange={(e) => setCouponMinOrder(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cp-desc" className="block text-xs text-[#9E988E]">
                  Short Description
                </label>
                <input
                  id="cp-desc"
                  type="text"
                  value={couponDesc}
                  onChange={(e) => setCouponDesc(e.target.value)}
                  placeholder="Seasonal sale discount"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              {couponError ? (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  {couponError}
                </p>
              ) : null}

              <button
                type="submit"
                className="h-11 w-full bg-[#C8A96B] text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
              >
                Save Coupon Code
              </button>
            </div>
          </form>

          <div className="lg:col-span-7">
            <div className="divide-y divide-[#F4F1EA]/8 border-t border-[#F4F1EA]/12">
              {coupons.map((coupon) => (
                <div
                  key={coupon.code}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-medium tracking-wider text-[#F4F1EA]">
                        {coupon.code}
                      </span>
                      <span
                        className={`text-xs ${
                          coupon.active ? 'text-[#6EE7B7]' : 'text-[#9E988E]'
                        }`}
                      >
                        {coupon.active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9E988E]">
                      {coupon.type === 'percent'
                        ? `${coupon.value}% off`
                        : `${formatUsd(coupon.value)} off`}{' '}
                      · Min {formatUsd(coupon.minOrderUsd)} · {coupon.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCouponActive(coupon.code)}
                      className="border border-[#F4F1EA]/16 px-3 py-1.5 text-xs text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
                    >
                      {coupon.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete coupon ${coupon.code}`}
                      onClick={() => onDeleteCoupon(coupon.code)}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#F4F1EA]/14 text-[#9E988E] hover:border-[#FCA5A5] hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {productModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Edit product' : 'Add product'}
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setProductModalOpen(false)}
          />
          <form
            onSubmit={handleProductSubmit}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#F4F1EA]/14 bg-[#101014] p-6 md:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#F4F1EA]/10 pb-4">
              <h2 className="font-display text-2xl font-normal text-[#F4F1EA]">
                {editingProduct ? 'Edit Ensemble' : 'New Ensemble'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setProductModalOpen(false)}
                className="text-[#9E988E] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="prod-title" className="block text-xs text-[#9E988E]">
                  Product Title
                </label>
                <input
                  id="prod-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mehfil Zari Organza Suit"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-cat" className="block text-xs text-[#9E988E]">
                  Category
                </label>
                <select
                  id="prod-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-fabric" className="block text-xs text-[#9E988E]">
                  Fabric Composition
                </label>
                <input
                  id="prod-fabric"
                  type="text"
                  required
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="Pure Raw Silk"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-pieces" className="block text-xs text-[#9E988E]">
                  Piece Count
                </label>
                <input
                  id="prod-pieces"
                  type="text"
                  value={pieceCount}
                  onChange={(e) => setPieceCount(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-yardage" className="block text-xs text-[#9E988E]">
                  Yardage Cut
                </label>
                <input
                  id="prod-yardage"
                  type="text"
                  value={yardage}
                  onChange={(e) => setYardage(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-color" className="block text-xs text-[#9E988E]">
                  Colorway
                </label>
                <input
                  id="prod-color"
                  type="text"
                  required
                  value={colorway}
                  onChange={(e) => setColorway(e.target.value)}
                  placeholder="Charcoal & Gold"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-swatch" className="block text-xs text-[#9E988E]">
                  Fallback Loom Swatch
                </label>
                <select
                  id="prod-swatch"
                  value={swatchPattern}
                  onChange={(e) =>
                    setSwatchPattern(e.target.value as NonNullable<Product['swatchPattern']>)
                  }
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm capitalize text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                >
                  {SWATCH_OPTIONS.map((sw) => (
                    <option key={sw} value={sw}>
                      {sw}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-price" className="block text-xs text-[#9E988E]">
                  Price (USD)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-compare" className="block text-xs text-[#9E988E]">
                  Compare-at Price (Optional)
                </label>
                <input
                  id="prod-compare"
                  type="number"
                  min="0"
                  step="any"
                  value={compareAtPriceUsd}
                  onChange={(e) => setCompareAtPriceUsd(e.target.value)}
                  placeholder="185"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prod-stock" className="block text-xs text-[#9E988E]">
                  Stock Quantity
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#F4F1EA]">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A96B]"
                  />
                  <span>Feature on storefront</span>
                </label>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prod-img" className="block text-xs text-[#9E988E]">
                  Image URL (Optional — uses woven loom swatch if empty)
                </label>
                <input
                  id="prod-img"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prod-desc" className="block text-xs text-[#9E988E]">
                  Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 w-full border border-[#F4F1EA]/14 bg-[#09090B] p-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prod-care" className="block text-xs text-[#9E988E]">
                  Care Instructions
                </label>
                <input
                  id="prod-care"
                  type="text"
                  value={careNote}
                  onChange={(e) => setCareNote(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
            </div>

            {productError ? (
              <p role="alert" className="mt-4 text-xs text-[#FCA5A5]">
                {productError}
              </p>
            ) : null}

            <div className="mt-6 flex justify-end gap-3 border-t border-[#F4F1EA]/10 pt-5">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="h-10 border border-[#F4F1EA]/16 px-5 text-xs text-[#F4F1EA] hover:border-[#F4F1EA]/40"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 bg-[#C8A96B] px-6 text-xs font-medium tracking-[0.06em] text-[#09090B] hover:bg-[#D9BE87]"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
