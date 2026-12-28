import type { User } from 'firebase/auth';
import { X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AccountView } from './components/AccountView';
import { AdminView } from './components/AdminView';
import { BagDrawer } from './components/BagDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailView } from './components/ProductDetailView';
import type { GmailDraft } from './services/gmailApi';
import {
  clearAccessToken,
  googleLogout,
  googleSignIn,
  initGoogleAuth,
} from './services/googleAuth';
import { useStore } from './store/useStore';
import { ORDER_STATUS_LABELS, type AccountTab, type ActiveView, type Order } from './types';
import { formatUsd } from './utils/format';

export default function App() {
  const store = useStore();
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');
  const [bagOpen, setBagOpen] = useState(false);

  // Google Workspace / Gmail in-memory auth state
  const [isCheckingGmailAuth, setIsCheckingGmailAuth] = useState(true);
  const [needsGmailAuth, setNeedsGmailAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [gmailAccessToken, setGmailAccessToken] = useState<string | null>(null);
  const [isSigningInGmail, setIsSigningInGmail] = useState(false);
  const [gmailAuthNotice, setGmailAuthNotice] = useState<string | null>(null);
  const [pendingGmailDraft, setPendingGmailDraft] = useState<GmailDraft | null>(null);
  const [adminInitialTab, setAdminInitialTab] = useState<
    'products' | 'orders' | 'coupons' | 'gmail'
  >('products');

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (signedInUser, accessToken) => {
        setGoogleUser(signedInUser);
        setGmailAccessToken(accessToken);
        setNeedsGmailAuth(false);
        setIsCheckingGmailAuth(false);
      },
      () => {
        setGoogleUser(null);
        setGmailAccessToken(null);
        setNeedsGmailAuth(true);
        setIsCheckingGmailAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleGmailSignIn = useCallback(async () => {
    setIsSigningInGmail(true);
    setGmailAuthNotice(null);
    try {
      const result = await googleSignIn();
      setGoogleUser(result.user);
      setGmailAccessToken(result.accessToken);
      setNeedsGmailAuth(false);
      store.showToast(`Connected Gmail (${result.user.email ?? 'Google account'}).`, 'success');
    } catch (err) {
      console.error('Gmail sign-in failed:', err);
      setGmailAuthNotice(
        'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsSigningInGmail(false);
    }
  }, [store]);

  const handleGmailSignOut = useCallback(async () => {
    try {
      await googleLogout();
      setGoogleUser(null);
      setGmailAccessToken(null);
      setNeedsGmailAuth(true);
      store.showToast('Disconnected Gmail.', 'info');
    } catch {
      store.showToast('Could not sign out cleanly.', 'error');
    }
  }, [store]);

  const handleGmailSessionExpired = useCallback((message: string) => {
    clearAccessToken();
    setGmailAccessToken(null);
    setNeedsGmailAuth(true);
    setGmailAuthNotice(message);
  }, []);

  const handleEmailReceiptFromBag = useCallback((order: Order) => {
    const lines = order.items
      .map((i) => `- ${i.quantity} × ${i.title} (${formatUsd(i.priceUsd)})`)
      .join('\n');
    setPendingGmailDraft({
      to: order.userEmail,
      subject: `Zareen Order #${order.orderNumber} — ${ORDER_STATUS_LABELS[order.status]}`,
      body: `Assalam-o-Alaikum ${order.shippingAddress.fullName},\n\nThank you for your Cash on Delivery order with Zareen!\n\nOrder #: ${order.orderNumber}\nItems:\n${lines}\n\nTotal Due on Delivery: ${formatUsd(order.totalUsd)}\nShipping Address: ${order.shippingAddress.street}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}\n\nWe will notify you once your parcel dispatches.`,
    });
    setAdminInitialTab('gmail');
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigate = useCallback(
    (
      view: ActiveView,
      options?: { section?: string; accountTab?: AccountTab }
    ) => {
      if (options?.accountTab) {
        setAccountTab(options.accountTab);
      }
      if (view === 'admin') {
        setAdminInitialTab('products');
      }
      setActiveView(view);
      if (options?.section) {
        window.setTimeout(() => {
          const el = document.getElementById(options.section!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const openProduct = useCallback((productId: string) => {
    setSelectedProductId(productId);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBuyNow = useCallback(
    (productId: string, quantity: number) => {
      store.addToCart(productId, quantity);
      setBagOpen(true);
    },
    [store]
  );

  const selectedProduct = selectedProductId
    ? store.products.find((p) => p.id === selectedProductId) ?? null
    : null;

  const relatedProducts = selectedProduct
    ? store.products.filter((p) => p.id !== selectedProduct.id)
    : [];

  const isAdmin = store.user?.role === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#F4F1EA]">
      <Header
        activeView={activeView}
        bagCount={store.bagCount}
        isAdmin={isAdmin}
        onNavigate={navigate}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' ? (
          <>
            <HeroSection
              onExplore={() => {
                const el = document.getElementById('collection');
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
            <CatalogSection
              products={store.products}
              wishlist={store.wishlist}
              onOpenProduct={openProduct}
              onAddToCart={(id) => store.addToCart(id, 1)}
              onToggleWishlist={store.toggleWishlist}
            />
            <CraftsmanshipSection />
          </>
        ) : activeView === 'product' && selectedProduct ? (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            isWishlisted={store.wishlist.includes(selectedProduct.id)}
            onBack={() => navigate('home', { section: 'collection' })}
            onAddToCart={store.addToCart}
            onBuyNow={handleBuyNow}
            onToggleWishlist={store.toggleWishlist}
            onOpenProduct={openProduct}
          />
        ) : activeView === 'account' ? (
          <AccountView
            activeTab={accountTab}
            user={store.user}
            orders={store.orders}
            products={store.products}
            wishlist={store.wishlist}
            onTabChange={setAccountTab}
            onSignIn={store.signInAccount}
            onSignOut={store.signOutAccount}
            onUpdateProfile={store.updateProfile}
            onCancelOrder={(orderId) => store.updateOrderStatus(orderId, 'cancelled')}
            onMoveToBag={(productId) => {
              store.addToCart(productId, 1);
              setBagOpen(true);
            }}
            onToggleWishlist={store.toggleWishlist}
            onOpenProduct={openProduct}
            onOpenAdmin={() => navigate('admin')}
          />
        ) : activeView === 'admin' ? (
          isAdmin ? (
            <AdminView
              key={adminInitialTab}
              products={store.products}
              orders={store.orders}
              coupons={store.coupons}
              onSaveProduct={store.saveProduct}
              onDeleteProduct={store.deleteProduct}
              onUpdateOrderStatus={store.updateOrderStatus}
              onSaveCoupon={store.saveCoupon}
              onToggleCouponActive={store.toggleCouponActive}
              onDeleteCoupon={store.deleteCoupon}
              isCheckingGmailAuth={isCheckingGmailAuth}
              needsGmailAuth={needsGmailAuth}
              googleUser={googleUser}
              gmailAccessToken={gmailAccessToken}
              isSigningInGmail={isSigningInGmail}
              gmailAuthNotice={gmailAuthNotice}
              pendingDraft={pendingGmailDraft}
              initialTab={adminInitialTab}
              onConsumeDraft={() => setPendingGmailDraft(null)}
              onGmailSignIn={() => void handleGmailSignIn()}
              onGmailSignOut={() => void handleGmailSignOut()}
              onGmailSessionExpired={handleGmailSessionExpired}
              onQueueOrderEmail={(draft) => setPendingGmailDraft(draft)}
              onNotify={store.showToast}
            />
          ) : (
            <div className="mx-auto max-w-lg px-5 py-24 text-center">
              <p className="text-xs tracking-[0.12em] text-[#C8A96B]">Restricted</p>
              <h1 className="font-display mt-2 text-3xl text-[#F4F1EA]">
                Store Owner Access Required
              </h1>
              <p className="mt-3 text-sm text-[#9E988E]">
                Sign in with the Store Owner account from the Account view to manage
                products, orders, and discount coupons.
              </p>
              <button
                type="button"
                onClick={() => navigate('account', { accountTab: 'orders' })}
                className="mt-7 bg-[#C8A96B] px-6 py-3 text-xs font-medium tracking-[0.06em] text-[#09090B] hover:bg-[#D9BE87]"
              >
                Go to Account
              </button>
            </div>
          )
        ) : (
          <div className="mx-auto max-w-lg px-5 py-24 text-center">
            <h1 className="font-display text-3xl text-[#F4F1EA]">Ensemble not found</h1>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="mt-6 border border-[#C8A96B] px-6 py-2.5 text-xs text-[#F4F1EA] hover:bg-[#C8A96B] hover:text-[#09090B]"
            >
              Return Home
            </button>
          </div>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <BagDrawer
        open={bagOpen}
        cartEntries={store.cartEntries}
        subtotalUsd={store.subtotalUsd}
        discountUsd={store.discountUsd}
        shippingUsd={store.shippingUsd}
        totalUsd={store.totalUsd}
        appliedCouponState={store.appliedCouponState}
        user={store.user}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={store.updateCartQuantity}
        onRemoveItem={store.removeFromCart}
        onApplyCoupon={store.applyCoupon}
        onRemoveCoupon={store.removeCoupon}
        onPlaceOrder={store.placeCodOrder}
        onEmailReceipt={isAdmin ? handleEmailReceiptFromBag : undefined}
        onViewOrderHistory={() => navigate('account', { accountTab: 'orders' })}
      />

      {/* Toast Stack */}
      {store.toasts.length > 0 ? (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2"
        >
          {store.toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center justify-between gap-4 border bg-[#141418] px-4 py-3 text-xs shadow-lg ${
                toast.tone === 'error'
                  ? 'border-[#FCA5A5]/45 text-[#FCA5A5]'
                  : toast.tone === 'success'
                  ? 'border-[#C8A96B]/50 text-[#F4F1EA]'
                  : 'border-[#F4F1EA]/18 text-[#F4F1EA]'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => store.dismissToast(toast.id)}
                className="text-[#9E988E] hover:text-[#F4F1EA]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
