import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { S, T } from '../utils/styles';

export default function Register() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', delivery_platform: 'Swiggy', work_type: 'bike', city: 'Mumbai' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await register(form); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px', fontFamily: "'Inter',-apple-system,sans-serif" }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: T.brand, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '800', color: '#fff' }}>G</div>
          <span style={{ fontSize: '14px', fontWeight: '700', color: T.text }}>GigInsure</span>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '700', color: T.text, letterSpacing: '-0.4px', marginBottom: '4px' }}>Create your account</h1>
          <p style={{ fontSize: '13px', color: T.textMuted }}>Start protecting your income in minutes</p>
        </div>

        <div style={{ background: T.card, borderRadius: '12px', padding: '28px', border: `1px solid ${T.border}` }}>
          {error && <div style={S.alert('error')}><span>⚠</span>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={S.grid(2, '12px')}>
              <div>
                <label style={S.label}>Full name</label>
                <input style={S.input} placeholder="Ravi Kumar" value={form.name} onChange={set('name')} required />
              </div>
              <div>
                <label style={S.label}>Phone number</label>
                <input style={S.input} placeholder="9876543210" value={form.phone} onChange={set('phone')} required />
              </div>
            </div>

            <label style={S.label}>Email address</label>
            <input style={S.input} type="email" placeholder="ravi@example.com" value={form.email} onChange={set('email')} required />

            <label style={S.label}>Password</label>
            <input style={S.input} type="password" placeholder="Minimum 6 characters" value={form.password} onChange={set('password')} required />

            <div style={S.grid(3, '10px')}>
              <div>
                <label style={S.label}>Platform</label>
                <select style={S.select} value={form.delivery_platform} onChange={set('delivery_platform')}>
                  {['Swiggy','Zomato','Blinkit','Other'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Vehicle</label>
                <select style={S.select} value={form.work_type} onChange={set('work_type')}>
                  {['bike','cycle','foot'].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>City</label>
                <select style={S.select} value={form.city} onChange={set('city')}>
                  {['Mumbai','Delhi','Bangalore','Chennai','Hyderabad'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <button style={{ ...S.btn('primary'), width: '100%', padding: '10px', fontSize: '13px', fontWeight: '600', justifyContent: 'center', marginTop: '4px' }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create account →'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: T.textMuted }}>
          Already have an account? <Link to="/login" style={{ color: T.brand, fontWeight: '500', textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
