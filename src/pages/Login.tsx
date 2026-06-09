import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const ok = login(email, password);
    setLoading(false);
    if (!ok) setError('Invalid email or password. Use the demo credentials below.');
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--bg-base, #0C1320)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          width: '100%', maxWidth: 420,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 20,
          padding: '40px 36px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 gap-3">
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #F59E0B, #D97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(245,158,11,0.35)',
          }}>
            <Wrench size={28} color="#fff" strokeWidth={2.5} />
          </div>
          <div className="text-center">
            <h1 style={{ color: '#EFF3F8', fontSize: 22, fontWeight: 700, margin: 0 }}>
              Demo Motors
            </h1>
            <p style={{ color: '#4E6070', fontSize: 13, margin: '4px 0 0' }}>
              Garage Management System
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label style={{ color: '#8EA4B8', fontSize: 12, fontWeight: 600, letterSpacing: '0.04em' }}>
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="demo@demo.com"
              required
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                padding: '11px 14px',
                color: '#EFF3F8',
                fontSize: 14,
                outline: 'none',
                width: '100%',
              }}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label style={{ color: '#8EA4B8', fontSize: 12, fontWeight: 600, letterSpacing: '0.04em' }}>
              PASSWORD
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Demo123"
                required
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 10,
                  padding: '11px 44px 11px 14px',
                  color: '#EFF3F8',
                  fontSize: 14,
                  outline: 'none',
                  width: '100%',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#4E6070', padding: 0,
                }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p style={{
              color: '#F87171', fontSize: 13,
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.15)',
              borderRadius: 8, padding: '8px 12px', margin: 0,
            }}>
              {error}
            </p>
          )}

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileTap={{ scale: 0.97 }}
            style={{
              marginTop: 4,
              background: loading
                ? 'rgba(245,158,11,0.5)'
                : 'linear-gradient(135deg, #F59E0B, #D97706)',
              border: 'none', borderRadius: 10,
              padding: '12px',
              color: '#fff', fontSize: 14, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <LogIn size={16} />
            {loading ? 'Signing in…' : 'Sign In'}
          </motion.button>
        </form>

        {/* Demo credentials hint */}
        <div style={{
          marginTop: 24,
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.15)',
          borderRadius: 10,
          padding: '14px 16px',
        }}>
          <p style={{ color: '#F59E0B', fontSize: 12, fontWeight: 700, margin: '0 0 6px', letterSpacing: '0.04em' }}>
            DEMO CREDENTIALS
          </p>
          <p style={{ color: '#8EA4B8', fontSize: 13, margin: 0, lineHeight: 1.8 }}>
            Email: <span style={{ color: '#EFF3F8', fontFamily: 'monospace' }}>demo@demo.com</span><br />
            Password: <span style={{ color: '#EFF3F8', fontFamily: 'monospace' }}>Demo123</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
