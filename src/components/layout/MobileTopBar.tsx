import { motion } from 'framer-motion';
import { Wrench, Bell, Languages } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

export default function MobileTopBar() {
  const { lang, toggle } = useLang();

  return (
    <motion.div
      initial={{ opacity: 0, y: -52 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="lg:hidden fixed top-0 left-0 right-0 flex items-center justify-between px-4"
      style={{
        height: 52,
        zIndex: 45,
        background: 'rgba(6,9,17,0.96)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            boxShadow: '0 0 16px rgba(245,158,11,0.35)',
          }}
        >
          <Wrench size={19} color="#050810" strokeWidth={2.5} />
        </div>
        <div>
          <div className="font-black leading-none" style={{ fontSize: 15, color: '#EFF3F8' }}>
            අසංක
          </div>
          <div className="font-bold leading-none mt-0.5" style={{ fontSize: 10.5, color: '#F59E0B' }}>
            මෝටර්ස්
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">

        {/* Language toggle pill */}
        <button
          onClick={toggle}
          className="flex items-center gap-1.5 rounded-full px-3"
          style={{
            height: 30,
            background: lang === 'si'
              ? 'linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(245,158,11,0.08) 100%)'
              : 'rgba(255,255,255,0.05)',
            border: `1px solid ${lang === 'si' ? 'rgba(245,158,11,0.35)' : 'rgba(255,255,255,0.1)'}`,
          }}
          aria-label={lang === 'si' ? 'Switch to English' : 'Switch to Sinhala'}
        >
          <Languages size={12} color={lang === 'si' ? '#F59E0B' : '#64748B'} />
          <span
            className="font-black tracking-wide"
            style={{ fontSize: 11, color: lang === 'si' ? '#F59E0B' : '#64748B' }}
          >
            {lang === 'si' ? 'SI' : 'EN'}
          </span>
        </button>

        {/* Bell */}
        <div className="relative">
          <button
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 36, height: 36,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.07)',
            }}
            aria-label="Notifications — 3 unread"
          >
            <Bell size={16} color="#64748B" />
          </button>
          <span
            className="absolute -top-[4px] -right-[4px] flex items-center justify-center rounded-full font-black"
            style={{
              minWidth: 16, height: 16,
              fontSize: 9, paddingInline: 3,
              background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              color: '#060911',
              lineHeight: 1,
              boxShadow: '0 0 0 1.5px #060911',
            }}
          >
            3
          </span>
        </div>
      </div>
    </motion.div>
  );
}
