import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  buildInitialTransactions,
} from '../data/seedData';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  PRODUCTS: 'hs_retail_v1_products',
  CUSTOMERS: 'hs_retail_v1_customers',
  STAFF: 'hs_retail_v1_staff',
  TRANSACTIONS: 'hs_retail_v1_transactions',
  ACTIVE_USER_ID: 'hs_retail_v1_active_user',
  STORE_OPEN: 'hs_retail_v1_store_open',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return typeof fallback === 'function' ? fallback() : fallback;
    return JSON.parse(raw);
  } catch {
    return typeof fallback === 'function' ? fallback() : fallback;
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    readStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [customers, setCustomers] = useState(() =>
    readStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  );
  const [staff, setStaff] = useState(() =>
    readStorage(STORAGE_KEYS.STAFF, INITIAL_STAFF)
  );
  const [transactions, setTransactions] = useState(() =>
    readStorage(STORAGE_KEYS.TRANSACTIONS, buildInitialTransactions)
  );
  const [activeUserId, setActiveUserId] = useState(() =>
    readStorage(STORAGE_KEYS.ACTIVE_USER_ID, 'STF-001')
  );
  const [storeOpen, setStoreOpen] = useState(() =>
    readStorage(STORAGE_KEYS.STORE_OPEN, true)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, JSON.stringify(activeUserId));
  }, [activeUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STORE_OPEN, JSON.stringify(storeOpen));
  }, [storeOpen]);

  const activeUser = staff.find((s) => s.id === activeUserId) || staff[0];
  const isAdmin = activeUser?.role === 'ADMIN';

  // Product CRUD
  const addProduct = (productData) => {
    const id = `PRD-${String(Date.now()).slice(-4)}`;
    const newProduct = { ...productData, id };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const adjustStock = (id, delta) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  };

  // Customer CRUD
  const addCustomer = (customerData) => {
    const id = `CUS-${String(Date.now()).slice(-4)}`;
    const newCustomer = {
      ...customerData,
      id,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (id, updates) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  // Staff CRUD
  const addStaff = (staffData) => {
    const id = `STF-${String(Date.now()).slice(-4)}`;
    const newMember = {
      ...staffData,
      id,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setStaff((prev) => [...prev, newMember]);
    return newMember;
  };

  const updateStaff = (id, updates) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  // Checkout / Transaction creation
  const completeTransaction = ({
    items,
    customerId,
    customerName,
    paymentMethod,
    subtotal,
    discountAmount,
    taxRate,
    taxAmount,
    total,
    amountPaid,
    changeDue,
  }) => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const seq = String(transactions.length + 101).padStart(4, '0');
    const txn = {
      id: `TXN-${datePart}-${seq}`,
      createdAt: now.toISOString(),
      cashierId: activeUser.id,
      cashierName: activeUser.name,
      customerId: customerId || null,
      customerName: customerName || 'Walk-in Customer',
      paymentMethod,
      status: 'COMPLETED',
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        sku: i.sku,
        qty: i.qty,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      discountAmount,
      taxRate,
      taxAmount,
      total,
      amountPaid,
      changeDue,
    };

    // Deduct inventory
    setProducts((prev) =>
      prev.map((p) => {
        const sold = items.find((i) => i.productId === p.id);
        if (!sold) return p;
        return { ...p, stock: Math.max(0, p.stock - sold.qty) };
      })
    );

    setTransactions((prev) => [txn, ...prev]);
    return txn;
  };

  const refundTransaction = (txnId) => {
    const target = transactions.find((t) => t.id === txnId);
    if (!target || target.status === 'REFUNDED') return;

    setTransactions((prev) =>
      prev.map((t) => (t.id === txnId ? { ...t, status: 'REFUNDED' } : t))
    );

    // Restore inventory
    setProducts((prev) =>
      prev.map((p) => {
        const returned = target.items.find((i) => i.productId === p.id);
        if (!returned) return p;
        return { ...p, stock: p.stock + returned.qty };
      })
    );
  };

  const resetDemo = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setProducts(INITIAL_PRODUCTS);
    setCustomers(INITIAL_CUSTOMERS);
    setStaff(INITIAL_STAFF);
    setTransactions(buildInitialTransactions());
    setActiveUserId('STF-001');
    setStoreOpen(true);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        customers,
        staff,
        transactions,
        activeUser,
        isAdmin,
        storeOpen,
        setStoreOpen,
        setActiveUserId,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addStaff,
        updateStaff,
        completeTransaction,
        refundTransaction,
        resetDemo,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
