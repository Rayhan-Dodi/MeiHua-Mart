import { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe, selectAuthInitialized, selectIsAuth, selectUserRole } from './store/authSlice';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { PageSpinner } from './components/ui/Spinner';

// ── Lazy-loaded pages ─────────────────────────────────────────────────────────
const HomePage              = lazy(() => import('./pages/public/HomePage'));
const AboutPage             = lazy(() => import('./pages/public/AboutPage'));
const HowItWorksPage        = lazy(() => import('./pages/public/HowItWorksPage'));
const ContactPage           = lazy(() => import('./pages/public/ContactPage'));
const PricingPage           = lazy(() => import('./pages/public/PricingPage'));

const LoginPage             = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage          = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage    = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage     = lazy(() => import('./pages/auth/ResetPasswordPage'));
const VerifyEmailPage       = lazy(() => import('./pages/auth/VerifyEmailPage'));

const AllCategoriesPage     = lazy(() => import('./pages/category/AllCategoriesPage'));
const CategoryListingPage   = lazy(() => import('./pages/category/CategoryListingPage'));
const ProductDetailPage     = lazy(() => import('./pages/category/ProductDetailPage'));
const SearchResultsPage     = lazy(() => import('./pages/search/SearchResultsPage'));
const SupplierProfilePage   = lazy(() => import('./pages/supplier/SupplierProfilePage'));
const SupplierDirectoryPage = lazy(() => import('./pages/supplier/SupplierDirectoryPage'));

const BuyerDashboard        = lazy(() => import('./pages/buyer/BuyerDashboard'));
const MyOrdersPage          = lazy(() => import('./pages/buyer/MyOrdersPage'));
const OrderDetailPage       = lazy(() => import('./pages/buyer/OrderDetailPage'));
const MyRFQsPage            = lazy(() => import('./pages/buyer/MyRFQsPage'));
const CreateRFQPage         = lazy(() => import('./pages/buyer/CreateRFQPage'));
const MessagesPage          = lazy(() => import('./pages/buyer/MessagesPage'));
const TradeToolsPage        = lazy(() => import('./pages/buyer/TradeToolsPage'));
const BuyerSettingsPage     = lazy(() => import('./pages/buyer/BuyerSettingsPage'));

const SupplierDashboard     = lazy(() => import('./pages/supplier-dash/SupplierDashboard'));
const ProductManagementPage = lazy(() => import('./pages/supplier-dash/ProductManagementPage'));
const AddProductPage        = lazy(() => import('./pages/supplier-dash/AddProductPage'));
const EditProductPage       = lazy(() => import('./pages/supplier-dash/EditProductPage'));
const RFQInboxPage          = lazy(() => import('./pages/supplier-dash/RFQInboxPage'));
const SupplierOrdersPage    = lazy(() => import('./pages/supplier-dash/SupplierOrdersPage'));
const VerificationPage      = lazy(() => import('./pages/supplier-dash/VerificationPage'));
const SupplierSettingsPage  = lazy(() => import('./pages/supplier-dash/SupplierSettingsPage'));

const AdminDashboard        = lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagementPage    = lazy(() => import('./pages/admin/UserManagementPage'));
const KYCQueuePage          = lazy(() => import('./pages/admin/KYCQueuePage'));
const AdminProductsPage     = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminOrdersPage       = lazy(() => import('./pages/admin/AdminOrdersPage'));

// ── Route Guards ──────────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  const isAuth = useSelector(selectIsAuth);
  const initialized = useSelector(selectAuthInitialized);
  const { pathname } = useLocation();
  if (!initialized) return <PageSpinner/>;
  if (!isAuth) return <Navigate to={`/login?redirect=${encodeURIComponent(pathname)}`} replace/>;
  return children;
}

function RequireRole({ children, roles }) {
  const role = useSelector(selectUserRole);
  if (!roles.includes(role)) return <Navigate to="/" replace/>;
  return children;
}

function RedirectIfAuth({ children }) {
  const isAuth = useSelector(selectIsAuth);
  if (isAuth) return <Navigate to="/" replace/>;
  return children;
}

// ── Layout wrapper ────────────────────────────────────────────────────────────
function Layout({ children, noFooter }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar/>
      <main className="flex-1">{children}</main>
      {!noFooter && <Footer/>}
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const dispatch    = useDispatch();
  const initialized = useSelector(selectAuthInitialized);

  // Initialize auth state on app load
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) dispatch(fetchMe());
    else       dispatch({ type: 'auth/me/rejected' }); // mark initialized
  }, [dispatch]);

  if (!initialized && localStorage.getItem('accessToken')) return <PageSpinner/>;

  return (
    <Suspense fallback={<PageSpinner/>}>
      <Routes>
        {/* ── Public ───────────────────────────────────────────────── */}
        <Route path="/" element={<Layout><HomePage/></Layout>}/>
        <Route path="/about"          element={<Layout><AboutPage/></Layout>}/>
        <Route path="/how-it-works"   element={<Layout><HowItWorksPage/></Layout>}/>
        <Route path="/contact"        element={<Layout><ContactPage/></Layout>}/>
        <Route path="/pricing"        element={<Layout><PricingPage/></Layout>}/>
        <Route path="/categories"     element={<Layout><AllCategoriesPage/></Layout>}/>
        <Route path="/c/:slug"        element={<Layout><CategoryListingPage/></Layout>}/>
        <Route path="/c/:l1/:l2"      element={<Layout><CategoryListingPage/></Layout>}/>
        <Route path="/c/:l1/:l2/:l3"  element={<Layout><CategoryListingPage/></Layout>}/>
        <Route path="/c/:l1/:l2/:l3/:l4" element={<Layout><CategoryListingPage/></Layout>}/>
        <Route path="/p/:slug"        element={<Layout><ProductDetailPage/></Layout>}/>
        <Route path="/search"         element={<Layout><SearchResultsPage/></Layout>}/>
        <Route path="/suppliers"      element={<Layout><SupplierDirectoryPage/></Layout>}/>
        <Route path="/supplier/:id"   element={<Layout><SupplierProfilePage/></Layout>}/>
        <Route path="/tools"          element={<Layout><TradeToolsPage/></Layout>}/>

        {/* ── Auth ─────────────────────────────────────────────────── */}
        <Route path="/login"    element={<RedirectIfAuth><Layout noFooter><LoginPage/></Layout></RedirectIfAuth>}/>
        <Route path="/register" element={<RedirectIfAuth><Layout noFooter><RegisterPage/></Layout></RedirectIfAuth>}/>
        <Route path="/forgot-password"      element={<Layout noFooter><ForgotPasswordPage/></Layout>}/>
        <Route path="/reset-password/:token" element={<Layout noFooter><ResetPasswordPage/></Layout>}/>
        <Route path="/verify-email/:token"   element={<Layout><VerifyEmailPage/></Layout>}/>

        {/* ── Buyer ────────────────────────────────────────────────── */}
        <Route path="/buyer/*" element={<RequireAuth><RequireRole roles={['buyer']}><Layout noFooter><BuyerRoutes/></Layout></RequireRole></RequireAuth>}/>

        {/* ── Supplier ─────────────────────────────────────────────── */}
        <Route path="/supplier-dash/*" element={<RequireAuth><RequireRole roles={['supplier']}><Layout noFooter><SupplierRoutes/></Layout></RequireRole></RequireAuth>}/>

        {/* ── Admin ────────────────────────────────────────────────── */}
        <Route path="/admin/*" element={<RequireAuth><RequireRole roles={['admin','superadmin']}><Layout noFooter><AdminRoutes/></Layout></RequireRole></RequireAuth>}/>

        {/* ── 404 ──────────────────────────────────────────────────── */}
        <Route path="*" element={<Layout><NotFound/></Layout>}/>
      </Routes>
    </Suspense>
  );
}

// ── Sub-route trees ───────────────────────────────────────────────────────────
function BuyerRoutes() {
  return (
    <Routes>
      <Route path="dashboard"       element={<BuyerDashboard/>}/>
      <Route path="orders"          element={<MyOrdersPage/>}/>
      <Route path="orders/:id"      element={<OrderDetailPage/>}/>
      <Route path="rfqs"            element={<MyRFQsPage/>}/>
      <Route path="rfqs/create"     element={<CreateRFQPage/>}/>
      <Route path="messages"        element={<MessagesPage/>}/>
      <Route path="trade-tools"     element={<TradeToolsPage/>}/>
      <Route path="settings"        element={<BuyerSettingsPage/>}/>
      <Route path="*"               element={<Navigate to="/buyer/dashboard" replace/>}/>
    </Routes>
  );
}

function SupplierRoutes() {
  return (
    <Routes>
      <Route path="dashboard"          element={<SupplierDashboard/>}/>
      <Route path="products"           element={<ProductManagementPage/>}/>
      <Route path="products/add"       element={<AddProductPage/>}/>
      <Route path="products/:id/edit"  element={<EditProductPage/>}/>
      <Route path="rfqs"               element={<RFQInboxPage/>}/>
      <Route path="orders"             element={<SupplierOrdersPage/>}/>
      <Route path="verification"       element={<VerificationPage/>}/>
      <Route path="settings"           element={<SupplierSettingsPage/>}/>
      <Route path="*"                  element={<Navigate to="/supplier-dash/dashboard" replace/>}/>
    </Routes>
  );
}

function AdminRoutes() {
  return (
    <Routes>
      <Route path="dashboard"  element={<AdminDashboard/>}/>
      <Route path="users"      element={<UserManagementPage/>}/>
      <Route path="kyc"        element={<KYCQueuePage/>}/>
      <Route path="products"   element={<AdminProductsPage/>}/>
      <Route path="orders"     element={<AdminOrdersPage/>}/>
      <Route path="*"          element={<Navigate to="/admin/dashboard" replace/>}/>
    </Routes>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="text-7xl font-black text-brand-red mb-4">404</div>
      <h1 className="text-2xl font-bold text-[#E6EDF3] mb-2">Page Not Found</h1>
      <p className="text-muted mb-6">The page you're looking for doesn't exist or has moved.</p>
      <a href="/" className="btn-primary btn-lg">Back to Home</a>
    </div>
  );
}
