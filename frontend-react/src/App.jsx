import React, { Suspense, lazy } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { AdminProvider } from './contexts/AdminContext';
import { ThemeProvider } from './contexts/ThemeContext';

import Layout from './components/Layout';
import ProtectedRoute from './components/admin/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Public pages (kept in main bundle for immediate rendering)
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Products from './pages/Products';
import Contact from './pages/Contact';
import Terms from './pages/legal/Terms';
import Privacy from './pages/legal/Privacy';
import Refund from './pages/legal/Refund';
import Shipping from './pages/legal/Shipping';
import Warranty from './pages/legal/Warranty';

// Lazy-load admin layout and admin pages (isolates recharts, gsap, framer-motion from public bundle)
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminLogin = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/admin/Products'));
const ProductVariants = lazy(() => import('./pages/admin/ProductVariants'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const NotFound = lazy(() => import('./pages/admin/NotFound'));
const Orders = lazy(() => import('./pages/admin/Orders'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const Customers = lazy(() => import('./pages/admin/Customers'));
const Analytics = lazy(() => import('./pages/admin/Analytics'));

const LoadingFallback = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
    <div className="spinner" />
  </div>
);

const withSuspense = (Component) => (
  <Suspense fallback={<LoadingFallback />}>
    <Component />
  </Suspense>
);

const hostname = window.location.hostname.toLowerCase();
const isDevHost = hostname === 'localhost' || hostname === '127.0.0.1';

const isAdminHost =
  hostname === 'admin.egreentechnology.co.in' ||
  (import.meta.env.DEV && isDevHost && window.location.pathname.startsWith('/admin'));

const publicRoutes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'services', element: <Services /> },
      { path: 'products', element: <Products /> },
      { path: 'contact', element: <Contact /> },
      { path: 'terms', element: <Terms /> },
      { path: 'privacy', element: <Privacy /> },
      { path: 'refund', element: <Refund /> },
      { path: 'shipping', element: <Shipping /> },
      { path: 'warranty', element: <Warranty /> },
    ],
  },

  { path: '*', element: withSuspense(NotFound) },
];

const adminRoutes = [
  // Opening the subdomain root sends visitors to the admin dashboard.
  // ProtectedRoute should redirect unauthenticated users to the login page.
  {
    path: '/',
    element: <Navigate to="/admin" replace />,
  },

  { path: '/admin/login', element: withSuspense(AdminLogin) },

  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        {withSuspense(AdminLayout)}
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: withSuspense(Dashboard) },
      { path: 'products', element: withSuspense(AdminProducts) },
      { path: 'products/:id/variants', element: withSuspense(ProductVariants) },
      { path: 'orders', element: withSuspense(Orders) },
      { path: 'categories', element: withSuspense(Categories) },
      { path: 'customers', element: withSuspense(Customers) },
      { path: 'analytics', element: withSuspense(Analytics) },
      { path: 'settings', element: withSuspense(Settings) },
      { path: '*', element: withSuspense(NotFound) },
    ],
  },

  { path: '*', element: <Navigate to="/admin" replace /> },
];

const router = createBrowserRouter(
  isAdminHost ? adminRoutes : publicRoutes
);

function App() {
  return (
    <ErrorBoundary>
      <AdminProvider>
        <ThemeProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ThemeProvider>
      </AdminProvider>
    </ErrorBoundary>
  );
}

export default App;

