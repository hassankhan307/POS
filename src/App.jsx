import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import PosTerminalPage from './pages/PosTerminalPage';
import InventoryPage from './pages/InventoryPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import StaffPage from './pages/StaffPage';
import AnalyticsPage from './pages/AnalyticsPage';

function AdminGuard({ children }) {
  const { isAdmin } = useStore();
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="pos" element={<PosTerminalPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="sales" element={<SalesHistoryPage />} />
            <Route
              path="products"
              element={
                <AdminGuard>
                  <ProductsPage />
                </AdminGuard>
              }
            />
            <Route path="customers" element={<CustomersPage />} />
            <Route
              path="staff"
              element={
                <AdminGuard>
                  <StaffPage />
                </AdminGuard>
              }
            />
            <Route
              path="analytics"
              element={
                <AdminGuard>
                  <AnalyticsPage />
                </AdminGuard>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
