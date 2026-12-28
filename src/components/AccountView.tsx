import { Heart, LogOut, Package, ShoppingBag, Trash2, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  ORDER_STATUS_LABELS,
  type AccountTab,
  type Order,
  type OrderStatus,
  type Product,
  type ShippingAddress,
  type UserProfile,
} from '../types';
import { formatShortDate, formatUsd } from '../utils/format';
import { FabricArtwork } from './FabricArtwork';

interface AccountViewProps {
  activeTab: AccountTab;
  user: UserProfile | null;
  orders: Order[];
  products: Product[];
  wishlist: string[];
  onTabChange: (tab: AccountTab) => void;
  onSignIn: (name: string, email: string, role?: 'customer' | 'admin') => void;
  onSignOut: () => void;
  onUpdateProfile: (name: string, address: ShippingAddress) => void;
  onCancelOrder: (orderId: string) => void;
  onMoveToBag: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenAdmin: () => void;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'text-[#FCD34D]',
  confirmed: 'text-[#C8A96B]',
  shipped: 'text-[#93C5FD]',
  delivered: 'text-[#6EE7B7]',
  cancelled: 'text-[#FCA5A5]',
};

export function AccountView({
  activeTab,
  user,
  orders,
  products,
  wishlist,
  onTabChange,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onCancelOrder,
  onMoveToBag,
  onToggleWishlist,
  onOpenProduct,
  onOpenAdmin,
}: AccountViewProps) {
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');

  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [fullName, setFullName] = useState(user?.defaultAddress?.fullName ?? user?.name ?? '');
  const [phone, setPhone] = useState(user?.defaultAddress?.phone ?? '');
  const [street, setStreet] = useState(user?.defaultAddress?.street ?? '');
  const [city, setCity] = useState(user?.defaultAddress?.city ?? '');
  const [postalCode, setPostalCode] = useState(user?.defaultAddress?.postalCode ?? '');

  useEffect(() => {
    setProfileName(user?.name ?? '');
    setFullName(user?.defaultAddress?.fullName ?? user?.name ?? '');
    setPhone(user?.defaultAddress?.phone ?? '');
    setStreet(user?.defaultAddress?.street ?? '');
    setCity(user?.defaultAddress?.city ?? '');
    setPostalCode(user?.defaultAddress?.postalCode ?? '');
  }, [user]);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const userOrders = user
    ? orders.filter(
        (order) =>
          user.role === 'admin' ||
          order.userEmail.toLowerCase() === user.email.toLowerCase()
      )
    : [];

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) return;
    const role = authEmail.trim().toLowerCase() === 'ar7601364@gmail.com' ? 'admin' : 'customer';
    onSignIn(authName.trim() || authEmail.split('@')[0], authEmail, role);
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileName, {
      fullName: fullName.trim() || profileName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 py-12 md:px-8 md:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#F4F1EA]/10 pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs tracking-[0.12em] text-[#C8A96B]">Personal Atelier</p>
          <h1 className="font-display mt-2 text-[clamp(2rem,3.4vw,3rem)] font-normal text-[#F4F1EA]">
            {user ? `Welcome, ${user.name}` : 'Customer Account'}
          </h1>
          {user ? (
            <p className="mt-1 text-xs text-[#9E988E]">
              {user.email} · {user.role === 'admin' ? 'Store Owner (Admin)' : 'Customer'}
            </p>
          ) : null}
        </div>

        {user ? (
          <div className="flex flex-wrap items-center gap-3">
            {user.role === 'admin' ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="border border-[#C8A96B]/55 px-4 py-2 text-xs font-medium text-[#C8A96B] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
              >
                Open Admin Console
              </button>
            ) : null}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 border border-[#F4F1EA]/16 px-4 py-2 text-xs text-[#9E988E] transition-colors hover:border-[#F4F1EA]/35 hover:text-[#F4F1EA]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Account sections"
        className="mt-7 flex items-center gap-7 border-b border-[#F4F1EA]/10"
      >
        {(
          [
            { id: 'orders', label: `Order History (${userOrders.length})` },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})` },
            { id: 'profile', label: 'Profile & Address' },
          ] as { id: AccountTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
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

      {/* Wishlist Tab (accessible even when signed out) */}
      {activeTab === 'wishlist' ? (
        <div className="mt-10">
          {wishlistProducts.length === 0 ? (
            <div className="border border-[#F4F1EA]/10 bg-[#111114] px-6 py-16 text-center">
              <Heart className="mx-auto h-6 w-6 text-[#9E988E]" />
              <p className="font-display mt-4 text-2xl text-[#F4F1EA]">
                Your wishlist is empty
              </p>
              <p className="mt-2 text-sm text-[#9E988E]">
                Save unstitched ensembles and heirloom shawls while browsing to revisit them anytime.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {wishlistProducts.map((product) => (
                <article key={product.id} className="flex flex-col border-b border-[#F4F1EA]/10 pb-6">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="aspect-[3/4] overflow-hidden bg-[#111114]"
                  >
                    <FabricArtwork
                      src={product.imageUrl}
                      alt={product.title}
                      swatchPattern={product.swatchPattern}
                      fabricLabel={product.fabric}
                      yardageLabel={product.yardage}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </button>
                  <p className="mt-3 text-xs text-[#9E988E]">
                    {product.pieceCount} · {product.yardage}
                  </p>
                  <h3 className="mt-1 text-base font-medium text-[#F4F1EA]">
                    {product.title}
                  </h3>
                  <p className="mt-1 text-sm tabular-nums text-[#F4F1EA]/85">
                    {formatUsd(product.priceUsd)}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => onMoveToBag(product.id)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 bg-[#C8A96B] px-4 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#D9BE87] disabled:bg-[#232329] disabled:text-[#9E988E]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{product.stock <= 0 ? 'Out of Stock' : 'Move to Bag'}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${product.title} from wishlist`}
                      onClick={() => onToggleWishlist(product.id)}
                      className="inline-flex h-10 w-10 items-center justify-center border border-[#F4F1EA]/15 text-[#9E988E] hover:border-[#FCA5A5] hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : !user ? (
        /* Sign-in Form when signed out */
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleAuthSubmit}
            className="border border-[#F4F1EA]/10 bg-[#111114] p-7 lg:col-span-6"
          >
            <h2 className="font-display text-2xl font-normal text-[#F4F1EA]">
              Sign in locally
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#9E988E]">
              Enter your name and email to view order history and store your default Cash on
              Delivery address in this browser.
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="acc-name" className="block text-xs text-[#9E988E]">
                  Full Name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Sara Ahmed"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="acc-email" className="block text-xs text-[#9E988E]">
                  Email Address
                </label>
                <input
                  id="acc-email"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 w-full bg-[#C8A96B] text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
              >
                Continue to Account
              </button>
            </div>
          </form>

          <div className="flex flex-col justify-center border border-[#F4F1EA]/10 bg-[#0D0D10] p-7 lg:col-span-6">
            <p className="text-xs tracking-wide text-[#C8A96B]">Store Owner Access</p>
            <h3 className="font-display mt-2 text-2xl text-[#F4F1EA]">
              Managing the Zareen catalog?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9E988E]">
              Switch directly into the Store Owner account to manage unstitched products,
              customer COD orders, and seasonal discount coupons.
            </p>
            <button
              type="button"
              onClick={() => onSignIn('Ayesha Rehman', 'ar7601364@gmail.com', 'admin')}
              className="mt-6 h-11 w-fit border border-[#C8A96B]/60 px-6 text-xs font-medium text-[#F4F1EA] transition-colors hover:bg-[#C8A96B] hover:text-[#09090B]"
            >
              Sign in as Store Owner
            </button>
          </div>
        </div>
      ) : activeTab === 'orders' ? (
        /* Orders History Tab */
        <div className="mt-10 space-y-5">
          {userOrders.length === 0 ? (
            <div className="border border-[#F4F1EA]/10 bg-[#111114] px-6 py-16 text-center">
              <Package className="mx-auto h-6 w-6 text-[#9E988E]" />
              <p className="font-display mt-4 text-2xl text-[#F4F1EA]">No orders placed yet</p>
              <p className="mt-2 text-sm text-[#9E988E]">
                Once you place a Cash on Delivery order, your receipt and fulfillment updates appear here.
              </p>
            </div>
          ) : (
            userOrders.map((order) => (
              <div
                key={order.id}
                className="border border-[#F4F1EA]/10 bg-[#111114] p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F1EA]/8 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="font-display text-xl tabular-nums text-[#F4F1EA]">
                        Order #{order.orderNumber}
                      </p>
                      <span className={`text-xs font-medium ${STATUS_STYLES[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9E988E]">
                      {formatShortDate(order.createdAt)} · Cash on Delivery ·{' '}
                      {order.shippingAddress.city}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-medium tabular-nums text-[#F4F1EA]">
                      {formatUsd(order.totalUsd)}
                    </p>
                    {order.couponCode ? (
                      <p className="text-xs text-[#6EE7B7]">
                        Coupon {order.couponCode} (−{formatUsd(order.discountUsd)})
                      </p>
                    ) : null}
                  </div>
                </div>

                <ul className="mt-4 space-y-2.5 text-sm">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-12 w-9 shrink-0 overflow-hidden bg-[#18181D]">
                          <FabricArtwork
                            src={item.imageUrl}
                            alt={item.title}
                            swatchPattern={item.swatchPattern}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[#F4F1EA]">{item.title}</p>
                          <p className="text-xs text-[#9E988E]">
                            Qty {item.quantity} · {item.pieceCount}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 tabular-nums text-[#F4F1EA]/85">
                        {formatUsd(item.priceUsd * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F1EA]/8 pt-4 text-xs text-[#9E988E]">
                  <p>
                    Delivering to: {order.shippingAddress.fullName},{' '}
                    {order.shippingAddress.street}, {order.shippingAddress.city}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                  {order.status === 'pending' ? (
                    <button
                      type="button"
                      onClick={() => onCancelOrder(order.id)}
                      className="text-[#FCA5A5] underline-offset-4 hover:underline"
                    >
                      Cancel Order
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Profile Tab */
        <form
          onSubmit={handleProfileSave}
          className="mt-10 max-w-xl border border-[#F4F1EA]/10 bg-[#111114] p-7"
        >
          <div className="flex items-center gap-2.5 text-[#C8A96B]">
            <User className="h-4 w-4" />
            <h2 className="font-display text-2xl font-normal text-[#F4F1EA]">
              Default Shipping Details
            </h2>
          </div>
          <p className="mt-1.5 text-xs text-[#9E988E]">
            Saved locally to pre-fill Cash on Delivery checkout faster.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs text-[#9E988E]">
                Account Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-recipient" className="block text-xs text-[#9E988E]">
                  Recipient Full Name
                </label>
                <input
                  id="prof-recipient"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs text-[#9E988E]">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-street" className="block text-xs text-[#9E988E]">
                Street Address
              </label>
              <input
                id="prof-street"
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-city" className="block text-xs text-[#9E988E]">
                  City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-postal" className="block text-xs text-[#9E988E]">
                  Postal Code
                </label>
                <input
                  id="prof-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#0D0D10] px-3 text-sm tabular-nums text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 h-11 bg-[#C8A96B] px-7 text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87]"
            >
              Save Shipping Profile
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
