import { motion } from 'framer-motion';
import { Search, Plus, ChevronRight } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import type { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  onAdd?: () => void;
  addLabel?: string;
  extra?: ReactNode;
}

export default function Header({ title, subtitle, breadcrumb, onAdd, addLabel, extra }: HeaderProps) {
  const { T } = useLang();
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex items-center justify-between px-4 md:px-8 py-3 md:py-4"
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(6,9,17,0.92)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <div className="min-w-0 flex-1 mr-3">
        {breadcrumb && (
          <div className="hidden sm:flex items-center gap-1.5 mb-1">
            <span className="text-[10.5px] font-medium" style={{ color: '#1E2A3D' }}>Asanka Motors</span>
            <ChevronRight size={10} color="#1E2A3D" />
            <span className="text-[10.5px] font-semibold" style={{ color: '#3E4E63' }}>{breadcrumb}</span>
          </div>
        )}
        <h1 className="text-[17px] md:text-[19px] font-black tracking-tight leading-none truncate" style={{ color: '#EFF3F8' }}>
          {title}
        </h1>
        {subtitle && (
          <p className="hidden sm:block text-[11.5px] font-medium mt-1" style={{ color: '#3E4E63' }}>{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Search — hidden on mobile */}
        <div className="hidden md:flex items-center gap-2">
          {extra ? extra : (
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#3E4E63' }} aria-hidden="true" />
              <input
                type="search"
                placeholder={T.search + '...'}
                className="input input-search pl-9 text-[13px]"
                style={{ width: 200, height: 34 }}
                aria-label={T.search}
              />
            </div>
          )}
        </div>

        {onAdd && (
          <motion.button
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={onAdd}
            className="btn btn-primary"
            style={{ boxShadow: '0 4px 16px rgba(245,158,11,0.25)' }}
          >
            <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
            <span className="hidden sm:inline">{addLabel || T.add}</span>
          </motion.button>
        )}
      </div>
    </motion.header>
  );
}
