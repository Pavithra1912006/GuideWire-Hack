import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { S, T } from '../utils/styles';

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { const w = await login(form.email, form.password); navigate(w.is_admin ? '/admin' : '/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Invalid email or password'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, display: 'flex', fontFamily: "'Inter',-apple-system,sans-serif" }}>
      {/* Left — Branding */}
      <div style={{ width: '420px', flexShrink: 0, borderRight: `1px solid ${T.border}`, padding: '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '56px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: T.brand, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '800', color: '#fff' }}>G</div>
            <span style={{ fontSize: '16px', fontWeight: '700', color: T.text }}>GigInsure</span>
          </div>

          <div style={{ marginBottom: '40px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '700', color: T.text, letterSpacing: '-0.8px', lineHeight: 1.3, marginBottom: '12px' }}>
              Parametric insurance for delivery workers
            </h1>
            <p style={{ fontSize: '14px', color: T.textMuted, lineHeight: 1.7 }}>
              Automatic payouts when rain, pollution, or traffic disrupts your deliveries. No claims. No paperwork.
            </p>
          </div>

          {/* Feature List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { icon: '⚡', title: 'Instant payouts',       desc: 'Auto-credited when disruption is detected' },
              { icon: '🧠', title: 'AI risk prediction',    desc: 'ML model monitors weather, AQI & traffic'  },
              { icon: '🛡️', title: '₹20/week coverage',     desc: 'Affordable micro-insurance for gig workers' },
            ].map(f => (
              <div key={f.title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: T.overlay, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>{f.icon}</div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: T.text, marginBottom: '2px' }}>{f.title}</div>
                  <div style={{ fontSize: '12px', color: T.textMuted }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div style={{ fontSize: '12px', color: T.textMuted }}>
          Supports Swiggy · Zomato · Blinkit · and more
        </div>
      </div>

      {/* Right — Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '360px' }}>
          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: T.text, marginBottom: '4px', letterSpacing: '-0.3px' }}>Sign in to your account</h2>
            <p style={{ fontSize: '13px', color: T.textMuted }}>Enter your credentials to continue</p>
          </div>

          {error && <div style={S.alert('error')}><span>⚠</span>{error}</div>}

          <form onSubmit={handleSubmit}>
            <label style={S.label}>Email address</label>
            <input style={S.input} type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required autoFocus />
            <label style={S.label}>Password</label>
            <input style={S.input} type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />

            <button style={{ ...S.btn('primary'), width: '100%', padding: '10px', fontSize: '13px', fontWeight: '600', justifyContent: 'center', marginTop: '4px' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Continue →'}
            </button>
          </form>

          <div style={{ marginTop: '20px', padding: '14px', borderRadius: '8px', background: T.surface, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '6px' }}>Don't have an account?</div>
            <Link to="/register" style={{ fontSize: '13px', color: T.brand, fontWeight: '500', textDecoration: 'none' }}>Create a free account →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
