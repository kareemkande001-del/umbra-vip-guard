import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {COMPANY_INFO, formatNaira} from '../data/siteData';
import {
  STORE_BUYER_TYPES,
  STORE_CATEGORIES,
  STORE_DELIVERY_METHODS,
  STORE_PRODUCTS,
  StoreBuyerType,
  StoreCategory,
  StoreDeliveryMethod,
  StoreProduct,
} from '../data/storeCatalog';

interface CartItem {
  sku: string;
  quantity: number;
}

interface OrderReceiptItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceNaira: number;
  lineTotalNaira: number;
}

interface OrderReceipt {
  referenceId: string;
  receivedAt: string;
  buyerType: string;
  deliveryMethod: string;
  totalNaira: number;
  items: OrderReceiptItem[];
  message: string;
}

const CART_STORAGE_KEY = 'umbra_security_store_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validSkus = new Set(STORE_PRODUCTS.map((p) => p.sku));
    return parsed
      .filter(
        (entry): entry is CartItem =>
          Boolean(entry) &&
          typeof entry.sku === 'string' &&
          validSkus.has(entry.sku) &&
          typeof entry.quantity === 'number' &&
          Number.isFinite(entry.quantity) &&
          entry.quantity >= 1,
      )
      .map((entry) => ({sku: entry.sku, quantity: Math.min(50, Math.floor(entry.quantity))}));
  } catch {
    return [];
  }
}

export const StorePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<StoreCategory>('All Gear');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [justAddedSku, setJustAddedSku] = useState<string | null>(null);

  // Checkout state
  const [fullName, setFullName] = useState('');
  const [buyerType, setBuyerType] = useState<StoreBuyerType>('General Public');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<StoreDeliveryMethod>(
    'Pickup at Abuja HQ (Area 10, Garki)',
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [cart]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [drawerOpen]);

  const productMap = useMemo(() => {
    const map = new Map<string, StoreProduct>();
    for (const product of STORE_PRODUCTS) {
      map.set(product.sku, product);
    }
    return map;
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return STORE_PRODUCTS.filter((product) => {
      const categoryOk =
        selectedCategory === 'All Gear' || product.category === selectedCategory;
      if (!categoryOk) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchTerm]);

  const detailedCart = useMemo(() => {
    return cart
      .map((item) => {
        const product = productMap.get(item.sku);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotalNaira: product.priceNaira * item.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, productMap]);

  const totalItems = detailedCart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalNaira = detailedCart.reduce((sum, item) => sum + item.lineTotalNaira, 0);

  const getCartQuantity = (sku: string) => cart.find((item) => item.sku === sku)?.quantity ?? 0;

  const handleAddToCart = (sku: string) => {
    setReceipt(null);
    setSubmitError(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.sku === sku);
      if (existing) {
        return prev.map((item) =>
          item.sku === sku ? {...item, quantity: Math.min(50, item.quantity + 1)} : item,
        );
      }
      return [...prev, {sku, quantity: 1}];
    });
    setJustAddedSku(sku);
    window.setTimeout(() => {
      setJustAddedSku((current) => (current === sku ? null : current));
    }, 1200);
  };

  const handleStepQuantity = (sku: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.sku === sku ? {...item, quantity: item.quantity + delta} : item,
        )
        .filter((item) => item.quantity > 0)
        .map((item) => ({...item, quantity: Math.min(50, item.quantity)})),
    );
  };

  const handleRemoveItem = (sku: string) => {
    setCart((prev) => prev.filter((item) => item.sku !== sku));
  };

  const handleSubmitOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (detailedCart.length === 0) {
      setSubmitError('Please add at least one item to your cart before submitting an order.');
      return;
    }
    if (deliveryMethod === 'Courier Delivery' && deliveryAddress.trim().length < 8) {
      setSubmitError('Please provide a complete delivery address for courier dispatch.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/store/order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: fullName.trim(),
          buyerType,
          email: email.trim(),
          phone: phone.trim(),
          deliveryMethod,
          deliveryAddress: deliveryAddress.trim(),
          notes: notes.trim(),
          website_honeypot: honeypot,
          items: detailedCart.map((item) => ({
            sku: item.sku,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        referenceId?: string;
        receivedAt?: string;
        buyerType?: string;
        deliveryMethod?: string;
        totalNaira?: number;
        items?: OrderReceiptItem[];
        message?: string;
      };

      if (!response.ok || !data.referenceId) {
        setSubmitError(
          data.error || 'Could not submit your order request. Please review your details and retry.',
        );
        return;
      }

      setReceipt({
        referenceId: data.referenceId,
        receivedAt: data.receivedAt || new Date().toISOString(),
        buyerType: data.buyerType || buyerType,
        deliveryMethod: data.deliveryMethod || deliveryMethod,
        totalNaira: typeof data.totalNaira === 'number' ? data.totalNaira : subtotalNaira,
        items: Array.isArray(data.items) ? data.items : [],
        message:
          data.message ||
          'Your order request has been logged by our Abuja operations desk awaiting payment and dispatch confirmation.',
      });
      setCart([]);
      setNotes('');
    } catch {
      setSubmitError('Network error while submitting your order request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F9FB] min-h-screen">
      {/* Compact Store Header */}
      <section className="bg-[#171C2B] text-white py-12 lg:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              UMBRA Equipment Supply · Abuja HQ
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight">
              Security Store
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Vetted patrol communications, surveillance kits, screening gear, access control
              hardware, and trauma response packs available to corporate clients, UMBRA personnel,
              and the general public.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-left sm:text-right">
              <p className="text-xs font-mono uppercase tracking-wider text-[#B8BEC9]">
                Order Basket
              </p>
              <p className="font-mono text-lg font-bold tabular-nums text-white">
                {formatNaira(subtotalNaira)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Open shopping cart with ${totalItems} items`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>View Cart ({totalItems})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Reassurance Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[#334155]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>Field-tested equipment supplied for clients, staff, and public orders</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>Collection at Area 10, Garki, Abuja or courier delivery</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>
              Procurement Desk:{' '}
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="font-mono font-semibold text-[#171C2B] hover:text-[#9D7D43]"
              >
                {COMPANY_INFO.phoneDisplay}
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Catalog Controls & Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Filters */}
          <div
            className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-lg w-full max-w-full overflow-x-auto sm:flex-wrap sm:w-fit"
            role="tablist"
            aria-label="Filter equipment by category"
          >
            {STORE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search Field */}
          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search gadget or SKU..."
              aria-label="Search store equipment"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-md bg-white border border-slate-200 text-sm text-[#101116] placeholder:text-[#64748B] focus:outline-none focus:border-[#171C2B]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#171C2B]">
              No matching equipment found
            </p>
            <p className="text-sm text-[#475569]">
              Try selecting another category or clearing your search filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All Gear');
                setSearchTerm('');
              }}
              className="px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const qtyInCart = getCartQuantity(product.sku);
              const isJustAdded = justAddedSku === product.sku;
              const imgBroken = Boolean(failedImages[product.sku]);

              return (
                <article
                  key={product.sku}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <div>
                    {/* Uniform 4:3 Studio Product Frame */}
                    <div className="aspect-[4/3] w-full bg-[#ECEFF3] overflow-hidden border-b border-slate-200 flex items-center justify-center">
                      {imgBroken ? (
                        <div className="flex flex-col items-center gap-2 text-[#64748B]">
                          <ShieldCheck className="w-10 h-10" aria-hidden="true" />
                          <span className="text-xs font-mono uppercase tracking-wider">
                            {product.sku}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={product.image}
                          alt={product.imageAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({...prev, [product.sku]: true}))
                          }
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    {/* Clean Unboxed Metadata */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                        <span className="font-medium text-[#9D7D43]">{product.category}</span>
                        <span className="font-mono">{product.sku}</span>
                      </div>

                      <h2 className="font-display font-bold text-lg text-[#171C2B] leading-snug">
                        {product.name}
                      </h2>

                      <p className="text-sm text-[#475569] leading-relaxed">
                        {product.shortDescription}
                      </p>

                      <ul className="space-y-1 pt-1 text-xs text-[#334155]">
                        {product.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <span
                              className="w-1 h-1 rounded-full bg-[#9D7D43] mt-1.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Price & Action Footer */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-xl font-bold tabular-nums text-[#171C2B]">
                        {formatNaira(product.priceNaira)}
                      </p>
                      <p className="text-[11px] text-[#475569]">{product.availability}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(product.sku)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isJustAdded
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#171C2B] text-white hover:bg-[#101116]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Added ({qtyInCart})</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                          <span>{qtyInCart > 0 ? `Add More (${qtyInCart})` : 'Add to Cart'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Ordering Note */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Bulk Procurement &amp; Staff Orders
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Submit your equipment order request through the basket below. All online orders are
              logged for review and payment confirmation by our Abuja operations desk prior to
              pickup or courier dispatch.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors whitespace-nowrap cursor-pointer"
            >
              Open Order Basket ({totalItems})
            </button>
          </div>
        </div>
      </section>

      {/* Slide-Over Cart & Order Checkout Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#101116]/60"
          role="dialog"
          aria-modal="true"
          aria-label="Security Store Order Basket"
        >
          <button
            type="button"
            aria-label="Close order basket backdrop"
            className="flex-1 cursor-default"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="sticky top-0 z-10 bg-[#171C2B] text-white px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between border-b border-white/10">
              <div>
                <h2 className="font-display font-bold text-lg">Order Basket</h2>
                <p className="text-xs text-[#B8BEC9]">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatNaira(subtotalNaira)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-md inline-flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close order basket"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 flex-1 space-y-6">
              {receipt ? (
                <div className="space-y-5">
                  <div className="p-5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>Order Request Logged</span>
                    </div>
                    <p className="text-xs text-emerald-900 leading-relaxed">{receipt.message}</p>
                    <p className="text-xs font-mono text-emerald-950 pt-1">
                      Reference: <strong>{receipt.referenceId}</strong>
                    </p>
                  </div>

                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                    {receipt.items.map((item) => (
                      <div
                        key={item.sku}
                        className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#171C2B]">{item.name}</p>
                          <p className="text-xs font-mono text-[#475569]">
                            {item.sku} · Qty {item.quantity} × {formatNaira(item.unitPriceNaira)}
                          </p>
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-[#171C2B]">
                          {formatNaira(item.lineTotalNaira)}
                        </span>
                      </div>
                    ))}
                    <div className="px-4 py-3 bg-[#F8F9FB] flex items-center justify-between text-sm font-bold text-[#171C2B]">
                      <span>Server-Verified Total</span>
                      <span className="font-mono tabular-nums">
                        {formatNaira(receipt.totalNaira)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">
                    Please quote <strong>{receipt.referenceId}</strong> when confirming payment or
                    pickup at Area 10, Garki, Abuja. Our desk is reachable on{' '}
                    <span className="font-mono font-semibold text-[#171C2B]">
                      {COMPANY_INFO.phoneDisplay}
                    </span>
                    .
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      setDrawerOpen(false);
                    }}
                    className="w-full py-3 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] cursor-pointer"
                  >
                    Continue Browsing Store
                  </button>
                </div>
              ) : detailedCart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
                  <p className="font-display font-bold text-base text-[#171C2B]">
                    Your basket is empty
                  </p>
                  <p className="text-sm text-[#475569] max-w-xs mx-auto">
                    Add cameras, radios, detectors, trauma kits, or access control units to submit
                    an order request.
                  </p>
                </div>
              ) : (
                <>
                  {/* Line Items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#475569]">
                        Selected Items
                      </h3>
                      <button
                        type="button"
                        onClick={() => setCart([])}
                        className="text-xs font-medium text-[#475569] hover:text-red-700 cursor-pointer"
                      >
                        Clear basket
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                      {detailedCart.map((item) => (
                        <div key={item.sku} className="p-4 flex gap-3.5 items-start">
                          <img
                            src={item.product.image}
                            alt={item.product.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-16 h-12 rounded object-cover bg-[#ECEFF3] border border-slate-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-[#171C2B] leading-snug">
                                {item.product.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.sku)}
                                aria-label={`Remove ${item.product.name}`}
                                className="text-[#64748B] hover:text-red-700 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <div className="inline-flex items-center border border-slate-300 rounded-md">
                                <button
                                  type="button"
                                  onClick={() => handleStepQuantity(item.sku, -1)}
                                  aria-label={`Decrease quantity of ${item.product.name}`}
                                  className="px-2 py-1 text-[#171C2B] hover:bg-slate-100 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleStepQuantity(item.sku, 1)}
                                  aria-label={`Increase quantity of ${item.product.name}`}
                                  className="px-2 py-1 text-[#171C2B] hover:bg-slate-100 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="font-mono text-sm font-bold tabular-nums text-[#171C2B]">
                                {formatNaira(item.lineTotalNaira)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-slate-200 text-sm">
                      <span className="font-semibold text-[#334155]">Estimated Total</span>
                      <span className="font-mono text-lg font-bold tabular-nums text-[#171C2B]">
                        {formatNaira(subtotalNaira)}
                      </span>
                    </div>
                  </div>

                  {/* Order Request Form */}
                  <form onSubmit={handleSubmitOrder} className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#475569]">
                      Buyer &amp; Fulfilment Details
                    </h3>

                    {/* Honeypot field */}
                    <input
                      type="text"
                      name="website_honeypot"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div>
                      <label
                        htmlFor="store-name"
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Full Name / Organisation Contact *
                      </label>
                      <input
                        id="store-name"
                        type="text"
                        required
                        minLength={2}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter full name"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="store-buyer-type"
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Buyer Category *
                      </label>
                      <select
                        id="store-buyer-type"
                        value={buyerType}
                        onChange={(e) => setBuyerType(e.target.value as StoreBuyerType)}
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      >
                        {STORE_BUYER_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="store-email"
                          className="block text-xs font-semibold text-[#171C2B] mb-1"
                        >
                          Email Address *
                        </label>
                        <input
                          id="store-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="store-phone"
                          className="block text-xs font-semibold text-[#171C2B] mb-1"
                        >
                          Telephone *
                        </label>
                        <input
                          id="store-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="080..."
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="store-delivery"
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Collection / Delivery Method *
                      </label>
                      <select
                        id="store-delivery"
                        value={deliveryMethod}
                        onChange={(e) =>
                          setDeliveryMethod(e.target.value as StoreDeliveryMethod)
                        }
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      >
                        {STORE_DELIVERY_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>

                    {deliveryMethod === 'Courier Delivery' && (
                      <div>
                        <label
                          htmlFor="store-address"
                          className="block text-xs font-semibold text-[#171C2B] mb-1"
                        >
                          Delivery Address *
                        </label>
                        <textarea
                          id="store-address"
                          required
                          rows={2}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Street, district, city, state"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="store-notes"
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Order Notes (Optional)
                      </label>
                      <textarea
                        id="store-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Staff ID number, site PO reference, or installation request..."
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    {submitError && (
                      <div
                        className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2"
                        role="alert"
                      >
                        <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="p-3 rounded-md bg-[#F8F9FB] border border-slate-200 flex items-start gap-2 text-xs text-[#475569]">
                      <Truck className="w-4 h-4 text-[#9D7D43] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        No card is charged online. Submitting logs an order request awaiting payment
                        and dispatch confirmation from our Abuja desk.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {submitting
                        ? 'SUBMITTING ORDER REQUEST...'
                        : `SUBMIT ORDER REQUEST (${formatNaira(subtotalNaira)})`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
