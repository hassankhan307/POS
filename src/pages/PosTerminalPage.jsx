import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  Check,
  User,
  CreditCard,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, STORE_INFO } from '../data/seedData';
import { formatPKR } from '../utils/format';
import ProductSwatch from '../components/ProductSwatch';
import ThermalReceiptModal from '../components/ThermalReceiptModal';

export default function PosTerminalPage() {
  const { products, customers, activeUser, storeOpen, completeTransaction } = useStore();

  const [category, setCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeFeedback, setBarcodeFeedback] = useState(null);

  const [cart, setCart] = useState([]);
  const [selectedCartId, setSelectedCartId] = useState(null);
  const [customerId, setCustomerId] = useState('');

  const [discountType, setDiscountType] = useState('PKR');
  const [discountValue, setDiscountValue] = useState('');
  const [taxRate, setTaxRate] = useState(STORE_INFO.defaultTaxRate);

  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cashReceived, setCashReceived] = useState('');
  const [completedTxn, setCompletedTxn] = useState(null);

  const searchInputRef = useRef(null);
  const cashInputRef = useRef(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = category === 'ALL' || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, category, searchQuery]);

  const addToCart = (product) => {
    if (!storeOpen) return;
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          unitPrice: product.sellingPrice,
          maxStock: product.stock,
          qty: 1,
        },
      ];
    });
    setSelectedCartId(product.id);
  };

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const prod = products.find((p) => p.id === productId);
          const max = prod ? prod.stock : item.maxStock;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          return { ...item, qty: Math.min(nextQty, max) };
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
    if (selectedCartId === productId) {
      setSelectedCartId(null);
    }
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const val = Number(discountValue) || 0;
    if (val <= 0 || subtotal <= 0) return 0;
    if (discountType === 'PCT') {
      return Math.min(subtotal, Math.round(subtotal * (Math.min(val, 100) / 100)));
    }
    return Math.min(subtotal, Math.round(val));
  }, [discountType, discountValue, subtotal]);

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableBase * taxRate);
  const total = taxableBase + taxAmount;

  const numericCash = paymentMethod === 'CASH' ? Number(cashReceived) || 0 : total;
  const changeDue = paymentMethod === 'CASH' ? Math.max(0, numericCash - total) : 0;
  const canComplete =
    storeOpen &&
    cart.length > 0 &&
    (paymentMethod !== 'CASH' || numericCash >= total);

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;
    const match = products.find(
      (p) => p.barcode.toLowerCase() === code || p.sku.toLowerCase() === code
    );
    if (match) {
      if (match.stock > 0) {
        addToCart(match);
        setBarcodeFeedback({ ok: true, msg: `ADDED: ${match.sku}` });
      } else {
        setBarcodeFeedback({ ok: false, msg: `OUT OF STOCK: ${match.sku}` });
      }
    } else {
      setBarcodeFeedback({ ok: false, msg: `NO MATCH: ${barcodeInput}` });
    }
    setBarcodeInput('');
    setTimeout(() => setBarcodeFeedback(null), 2200);
  };

  const handleCompleteSale = () => {
    if (!canComplete) {
      if (paymentMethod === 'CASH' && cashInputRef.current) {
        cashInputRef.current.focus();
      }
      return;
    }

    const selectedCustomer = customers.find((c) => c.id === customerId);
    const txn = completeTransaction({
      items: cart,
      customerId: selectedCustomer?.id || null,
      customerName: selectedCustomer?.name || 'Walk-in Customer',
      paymentMethod,
      subtotal,
      discountAmount,
      taxRate,
      taxAmount,
      total,
      amountPaid: paymentMethod === 'CASH' ? numericCash : total,
      changeDue,
    });

    setCompletedTxn(txn);
    setCart([]);
    setSelectedCartId(null);
    setDiscountValue('');
    setCashReceived('');
    setCustomerId('');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        if (completedTxn) return;
        if (canComplete) {
          handleCompleteSale();
        } else {
          cashInputRef.current?.focus();
        }
      } else if (e.key === 'Escape') {
        if (completedTxn) {
          setCompletedTxn(null);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      } else if (e.key === 'Delete') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (selectedCartId) {
          e.preventDefault();
          removeFromCart(selectedCartId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F2F0E9]">
      {/* Terminal Header Bar */}
      <header className="px-5 py-3 border-b-2 border-[#191919] flex flex-wrap items-center justify-between gap-3 bg-[#F2F0E9] shrink-0">
        <div className="flex items-baseline gap-3">
          <span className="font-mono-num text-lg font-bold text-[#FF5A1F] leading-none">02</span>
          <h1 className="font-display text-sm font-bold tracking-[0.14em] uppercase">
            POS TERMINAL // {STORE_INFO.registerId}
          </h1>
          {!storeOpen && (
            <span className="bg-[#FF5A1F] text-white font-mono-num text-[10px] px-2 py-0.5 font-bold">
              REGISTER LOCKED — STORE CLOSED
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 font-mono-num text-[10px] text-[#96958E]">
          <span>
            <kbd className="border border-[#191919] px-1.5 py-0.5 text-[#191919] bg-white mr-1 font-bold">
              F2
            </kbd>
            SEARCH
          </span>
          <span>
            <kbd className="border border-[#191919] px-1.5 py-0.5 text-[#191919] bg-white mr-1 font-bold">
              F4
            </kbd>
            SETTLE
          </span>
          <span>
            <kbd className="border border-[#191919] px-1.5 py-0.5 text-[#191919] bg-white mr-1 font-bold">
              DEL
            </kbd>
            REMOVE
          </span>
          <span>
            <kbd className="border border-[#191919] px-1.5 py-0.5 text-[#191919] bg-white mr-1 font-bold">
              ESC
            </kbd>
            CLOSE
          </span>
        </div>
      </header>

      {/* Three-Zone Hardware Checkout Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT ZONE: Categories, Search, Barcode & Product List (5 cols) */}
        <section className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#191919] flex flex-col min-h-0">
          <div className="p-3.5 border-b border-[#191919] space-y-2.5 bg-[#EAE7DE] shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product or SKU [F2]"
                  className="w-full bg-white border border-[#191919] pl-8 pr-3 py-2 text-xs font-mono-num focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <form onSubmit={handleBarcodeSubmit} className="relative">
                <Barcode className="w-3.5 h-3.5 text-[#96958E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Scan barcode + Enter"
                  className="w-full bg-white border border-[#191919] pl-8 pr-3 py-2 text-xs font-mono-num focus:outline-none focus:border-[#FF5A1F]"
                />
              </form>
            </div>

            {barcodeFeedback && (
              <div
                className={`font-mono-num text-[10px] px-2.5 py-1 font-bold uppercase ${
                  barcodeFeedback.ok
                    ? 'bg-[#191919] text-[#F2F0E9]'
                    : 'bg-[#FF5A1F] text-white'
                }`}
              >
                {barcodeFeedback.msg}
              </div>
            )}

            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 font-mono-num text-[10px] font-bold tracking-wider border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                      : 'bg-white text-[#191919] border-[#191919]/40 hover:border-[#191919]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#191919]/15 bg-[#F2F0E9]">
            {filteredProducts.length === 0 ? (
              <div className="p-8 text-center font-mono-num text-xs text-[#96958E]">
                NO MATCHING PRODUCTS FOUND
              </div>
            ) : (
              filteredProducts.map((product) => {
                const outOfStock = product.stock <= 0;
                const lowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;
                return (
                  <button
                    key={product.id}
                    disabled={outOfStock || !storeOpen}
                    onClick={() => addToCart(product)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 border-l-4 border-l-transparent transition-all ${
                      outOfStock || !storeOpen
                        ? 'opacity-45 cursor-not-allowed bg-[#EAE7DE]'
                        : 'hover:bg-white hover:border-l-[#FF5A1F] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductSwatch product={product} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{product.name}</div>
                        <div className="flex items-center gap-2 font-mono-num text-[10px] text-[#96958E] mt-0.5">
                          <span>{product.sku}</span>
                          <span>·</span>
                          <span
                            className={
                              outOfStock
                                ? 'text-[#FF5A1F] font-bold'
                                : lowStock
                                ? 'text-[#FF5A1F] font-semibold'
                                : ''
                            }
                          >
                            {outOfStock ? 'OUT OF STOCK' : `STK: ${product.stock}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="font-mono-num text-xs font-bold shrink-0">
                      {formatPKR(product.sellingPrice)}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* CENTER ZONE: Current Transaction & Cart (4 cols) */}
        <section className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#191919] flex flex-col min-h-0 bg-white">
          <div className="px-4 py-3 border-b border-[#191919] bg-[#EAE7DE] flex items-center justify-between gap-2 shrink-0">
            <div className="font-mono-num text-[11px] font-bold tracking-wider uppercase">
              CURRENT TRANSACTION ({cart.reduce((s, i) => s + i.qty, 0)} ITEMS)
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => {
                  setCart([]);
                  setSelectedCartId(null);
                }}
                className="font-mono-num text-[10px] text-[#FF5A1F] hover:underline uppercase font-bold cursor-pointer"
              >
                CLEAR ALL
              </button>
            )}
          </div>

          <div className="px-4 py-2.5 border-b border-[#191919]/20 flex items-center gap-2 bg-[#F2F0E9]/60 shrink-0">
            <User className="w-3.5 h-3.5 text-[#96958E] shrink-0" />
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full bg-transparent text-xs font-mono-num focus:outline-none cursor-pointer"
            >
              <option value="">WALK-IN CUSTOMER (GUEST)</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.toUpperCase()} — {c.phone}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#191919]/15">
            {cart.length === 0 ? (
              <div className="h-full min-h-[200px] flex flex-col items-center justify-center p-6 text-center">
                <div className="font-mono-num text-xs text-[#96958E] uppercase tracking-widest">
                  NO ITEMS IN REGISTER
                </div>
                <div className="font-mono-num text-[10px] text-[#96958E] mt-1">
                  SELECT PRODUCT OR SCAN BARCODE TO BEGIN
                </div>
              </div>
            ) : (
              cart.map((item) => {
                const isSelected = selectedCartId === item.productId;
                return (
                  <div
                    key={item.productId}
                    onClick={() => setSelectedCartId(item.productId)}
                    className={`px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#F2F0E9] border-l-4 border-l-[#FF5A1F]' : 'hover:bg-[#F2F0E9]/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{item.name}</div>
                      <div className="font-mono-num text-[10px] text-[#96958E] mt-0.5">
                        {item.sku} · {formatPKR(item.unitPrice)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateQty(item.productId, -1);
                        }}
                        className="w-6 h-6 border border-[#191919] flex items-center justify-center hover:bg-[#191919] hover:text-white cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono-num text-xs font-bold">
                        {item.qty}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateQty(item.productId, 1);
                        }}
                        className="w-6 h-6 border border-[#191919] flex items-center justify-center hover:bg-[#191919] hover:text-white cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-24 text-right font-mono-num text-xs font-bold shrink-0">
                      {formatPKR(item.qty * item.unitPrice)}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromCart(item.productId);
                      }}
                      className="p-1 text-[#96958E] hover:text-[#FF5A1F] cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-[#191919] p-4 bg-[#EAE7DE] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-[10px] text-[#96958E] uppercase">DISCOUNT</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setDiscountType(discountType === 'PKR' ? 'PCT' : 'PKR')}
                  className="px-2 py-1 border border-[#191919] bg-white font-mono-num text-[10px] font-bold cursor-pointer"
                >
                  {discountType === 'PKR' ? 'PKR' : '%'}
                </button>
                <input
                  type="number"
                  min="0"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder="0"
                  className="w-24 bg-white border border-[#191919] px-2 py-1 text-right font-mono-num text-xs focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num text-[10px] text-[#96958E] uppercase">TAX RATE</span>
              <div className="flex items-center gap-1">
                {[0.17, 0.05, 0].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setTaxRate(rate)}
                    className={`px-2 py-1 border font-mono-num text-[10px] font-semibold cursor-pointer ${
                      taxRate === rate
                        ? 'bg-[#191919] text-white border-[#191919]'
                        : 'bg-white text-[#191919] border-[#191919]/40'
                    }`}
                  >
                    {Math.round(rate * 100)}%
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#191919]/20 pt-2 space-y-1 font-mono-num text-xs">
              <div className="flex justify-between">
                <span className="text-[#96958E]">SUBTOTAL</span>
                <span>{formatPKR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#FF5A1F] font-semibold">
                  <span>DISCOUNT</span>
                  <span>-{formatPKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#96958E]">GST ({Math.round(taxRate * 100)}%)</span>
                <span>{formatPKR(taxAmount)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT ZONE: Dark Hardware Settlement Console (3 cols) */}
        <section className="lg:col-span-3 flex flex-col justify-between bg-[#191919] text-[#F2F0E9] min-h-0">
          <div className="p-5 space-y-6">
            {/* Visually Dominant Total */}
            <div className="border-b border-[#F2F0E9]/20 pb-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] tracking-[0.2em] text-[#96958E] uppercase">
                  TOTAL PAYABLE
                </span>
                <span className="w-2 h-2 bg-[#FF5A1F]" />
              </div>
              <div className="font-mono-num text-4xl xl:text-[42px] font-bold tracking-tight text-white mt-2 leading-none break-all">
                {formatPKR(total)}
              </div>
              <div className="font-mono-num text-[10px] text-[#96958E] mt-3">
                CASHIER: {activeUser?.name.toUpperCase()}
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase mb-2.5">
                PAYMENT METHOD
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'CASH', label: 'CASH', icon: Banknote },
                  { id: 'CARD', label: 'CARD', icon: CreditCard },
                  { id: 'JAZZCASH', label: 'JAZZCASH', icon: Smartphone },
                  { id: 'EASYPAISA', label: 'EASYPAISA', icon: Smartphone },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 border font-mono-num text-[11px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                          : 'bg-[#242424] text-[#F2F0E9] border-[#F2F0E9]/20 hover:border-[#F2F0E9]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cash Received & Change Due */}
            {paymentMethod === 'CASH' ? (
              <div className="space-y-3">
                <div>
                  <div className="font-mono-num text-[10px] tracking-[0.16em] text-[#96958E] uppercase mb-1.5">
                    CASH RECEIVED (PKR)
                  </div>
                  <input
                    ref={cashInputRef}
                    type="number"
                    min="0"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    placeholder="0"
                    className="w-full bg-white text-[#191919] border border-white px-3 py-2.5 font-mono-num text-xl font-bold text-right focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                  <div className="grid grid-cols-4 gap-1 mt-1.5">
                    <button
                      onClick={() => setCashReceived(String(total))}
                      className="py-1.5 border border-[#F2F0E9]/30 bg-[#242424] hover:bg-[#F2F0E9] hover:text-[#191919] font-mono-num text-[10px] font-bold cursor-pointer"
                    >
                      EXACT
                    </button>
                    {[1000, 5000, 10000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setCashReceived(String(amt))}
                        className="py-1.5 border border-[#F2F0E9]/30 bg-[#242424] hover:bg-[#F2F0E9] hover:text-[#191919] font-mono-num text-[10px] font-bold cursor-pointer"
                      >
                        {amt / 1000}K
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-[#F2F0E9]/20 bg-[#141414] p-3.5 flex items-baseline justify-between">
                  <span className="font-mono-num text-[10px] text-[#96958E] uppercase">
                    CHANGE DUE
                  </span>
                  <span
                    className={`font-mono-num text-2xl font-bold ${
                      changeDue > 0 ? 'text-[#FF5A1F]' : 'text-[#F2F0E9]'
                    }`}
                  >
                    {formatPKR(changeDue)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="border border-[#F2F0E9]/20 bg-[#141414] p-4 font-mono-num text-xs space-y-1">
                <div className="text-[10px] text-[#96958E] uppercase">ELECTRONIC SETTLEMENT</div>
                <div className="font-bold text-white">
                  {paymentMethod} TERMINAL READY · {formatPKR(total)}
                </div>
              </div>
            )}
          </div>

          {/* Complete Transaction CTA */}
          <div className="p-5 border-t border-[#F2F0E9]/15 bg-[#141414]">
            <button
              disabled={!canComplete}
              onClick={handleCompleteSale}
              className={`w-full py-4 px-4 font-mono-num text-xs font-bold tracking-[0.14em] uppercase flex items-center justify-center gap-2 transition-colors ${
                canComplete
                  ? 'bg-[#FF5A1F] text-white hover:bg-[#e14b14] cursor-pointer'
                  : 'bg-[#2A2A2A] text-[#96958E] cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              COMPLETE TRANSACTION [F4]
            </button>
          </div>
        </section>
      </div>

      {completedTxn && (
        <ThermalReceiptModal
          transaction={completedTxn}
          onClose={() => setCompletedTxn(null)}
        />
      )}
    </div>
  );
}
