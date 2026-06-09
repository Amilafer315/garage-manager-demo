import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Calendar, ClipboardList, Package, Receipt, BarChart2 } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

const TABS = [
  { to: '/',             icon: LayoutDashboard, en: 'Home',    si: 'මුල',    end: true },
  { to: '/appointments', icon: Calendar,         en: 'Appts',   si: 'හමු'              },
  { to: '/jobs',         icon: ClipboardList,    en: 'Jobs',    si: 'කාර්ය'            },
  { to: '/inventory',    icon: Package,          en: 'Stock',   si: 'ගබඩා'            },
  { to: '/billing',      icon: Receipt,          en: 'Bill',    si: 'ගිණුම්'          },
  { to: '/reports',      icon: BarChart2,        en: 'Reports', si: 'වාර්තා'          },
];

export default function BottomNav() {
  const { lang } = useLang();

  return (
    <nav
      role="navigation"
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(6,9,17,0.92)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="flex items-stretch" style={{ height: 60 }}>
        {TABS.map(({ to, icon: Icon, en, si, end }) => (
          <NavLink key={to} to={to} end={end} className="flex-1" aria-label={en}>
            {({ isActive }) => (
              <div className="relative flex flex-col items-center justify-center h-full gap-[3px] px-1">
                {isActive && (
                  <motion.div
                    layoutId="bnPill"
                    className="absolute rounded-[14px]"
                    style={{
                      inset: '7px 5px',
                      background: 'linear-gradient(135deg, rgba(245,158,11,0.14) 0%, rgba(245,158,11,0.06) 100%)',
                      border: '1px solid rgba(245,158,11,0.22)',
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                {isActive && (
                  <motion.div
                    className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 24, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    style={{ background: 'linear-gradient(90deg, #F59E0B, #D97706)' }}
                  />
                )}
                <div className="relative z-10">
                  <Icon size={20} color={isActive ? '#F59E0B' : '#334155'} strokeWidth={isActive ? 2.5 : 1.8} aria-hidden="true" />
                </div>
                <span className="relative z-10 leading-none font-bold tracking-wide"
                  style={{ fontSize: 9, color: isActive ? '#F59E0B' : '#2A3A50' }}>
                  {lang === 'si' ? si : en}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
