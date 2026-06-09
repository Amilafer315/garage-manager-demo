import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import MobileTopBar from './components/layout/MobileTopBar';
import Dashboard    from './pages/Dashboard';
import Appointments from './pages/Appointments';
import JobCards     from './pages/JobCards';
import Inventory    from './pages/Inventory';
import Billing      from './pages/Billing';
import Customers    from './pages/Customers';
import Reports      from './pages/Reports';
import Settings     from './pages/Settings';
import Login        from './pages/Login';

function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center"
    >
      <div className="text-[72px] font-black" style={{ color: 'rgba(245,158,11,0.15)', lineHeight: 1 }}>404</div>
      <p className="text-[20px] font-bold" style={{ color: '#EFF3F8' }}>Page not found</p>
      <p className="text-[14px]" style={{ color: '#3E4E63' }}>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary mt-2">Go to Dashboard</Link>
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"             element={<Dashboard />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/jobs"         element={<JobCards />} />
        <Route path="/inventory"    element={<Inventory />} />
        <Route path="/billing"      element={<Billing />} />
        <Route path="/customers"    element={<Customers />} />
        <Route path="/reports"      element={<Reports />} />
        <Route path="/settings"     element={<Settings />} />
        <Route path="*"             element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function AppShell() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Login />;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <Sidebar />
      <MobileTopBar />
      <main className="main-app min-h-screen overflow-y-auto">
        <AnimatedRoutes />
      </main>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AppShell />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#131A24',
                color: '#EFF3F8',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 500,
              },
              success: {
                iconTheme: { primary: '#10B981', secondary: '#131A24' },
              },
              error: {
                iconTheme: { primary: '#EF4444', secondary: '#131A24' },
              },
            }}
          />
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}
