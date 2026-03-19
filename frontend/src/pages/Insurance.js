import { useEffect, useState } from 'react';
import api from '../services/api';
import { S, T } from '../utils/styles';

export default function Insurance() {
  const [status, setStatus]       = useState(null);
  const [history, setHistory]     = useState([]);
  const [balance, setBalance]     = useState(0);
  const [pricing, setPricing]     = useState(null);
  const [msg, setMsg]             = useState('');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(true);
  const [addAmount, setAddAmount] = useState('');

  const fetchData = async () => {
    const [s, h, w, p] = await Promise.all([
      api.get('/insurance/status'),
      api.get('/insurance/history'),
      api.get('/workers/wallet'),
      api.get('/pricing/dynamic-price'),
    ]);
    setStatus(s.data); setHistory(h.data); setBalance(w.data.balance); setPricing(p.data); setLoading(false);
  };
  useEffect(() => { fetchData(); }, []);

  const handleActivate = async () => {
    setMsg(''); setError('');
    try { const { data } = await api.post('/pricing/activate-dynamic'); setMsg(data.message); fetchData(); }
    catch (err) { setError(err.response?.data?.message || 'Activation failed'); }
  };

  const handleAddFunds = async () => {
    if (!addAmount || isNaN(addAmount) || Number(addAmount) <= 0) return;
    try { await api.post('/insurance/add-funds', { amount: Number(addAmount) }); setMsg(`₹${addAmount} added to wallet`); setAddAmount(''); fetchData(); }
    catch (err) { setError(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  const daysLeft = status?.policy ? Math.ceil((new Date(status.policy.coverage_end) - new Date()) / 86400000) : 0;
  const pricingColor = pricing?.riskTier === 'High' ? T.danger : pricing?.riskTier === 'Medium' ? T.warning : T.success;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Insurance</h1>
          <p style={S.pageSubtitle}>Weekly micro-insurance with dynamic AI pricing</p>
        </div>

        {msg   && <div style={S.alert('success')}><span>✓</span>{msg}</div>}
        {error && <div style={S.alert('error')}><span>⚠</span>{error}</div>}

        {/* Status + Pricing Row */}
        <div style={{ ...S.grid(2, '12px'), marginBottom: '16px' }}>
          {/* Policy Status */}
          <div style={{ ...S.card, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <span style={S.sectionTitle}>Policy Status</span>
              <span style={S.badge(status?.active ? T.success : T.danger)}>
                <span style={{ ...S.dot(status?.active ? T.success : T.danger), width: '5px', height: '5px' }} />
                {status?.active ? 'Active' : 'Inactive'}
              </span>
            </div>
            {status?.active ? (
              <>
                <div style={{ fontSize: '28px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>{daysLeft} days</div>
                <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '12px' }}>Expires {new Date(status.policy.coverage_end).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                <div style={{ height: '3px', background: T.overlay, borderRadius: '2px' }}>
                  <div style={{ height: '100%', width: `${(daysLeft / 7) * 100}%`, background: T.success, borderRadius: '2px' }} />
                </div>
              </>
            ) : (
              <div style={{ fontSize: '13px', color: T.textMuted, marginTop: '4px' }}>No active policy</div>
            )}
          </div>

          {/* Dynamic Pricing */}
          <div style={{ ...S.card, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <span style={S.sectionTitle}>AI Pricing</span>
              <span style={S.badge(pricingColor)}>{pricing?.riskTier} Risk</span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>₹{pricing?.premium}<span style={{ fontSize: '14px', color: T.textMuted, fontWeight: '400' }}>/week</span></div>
            <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '12px' }}>{pricing?.reason}</div>
            {!status?.active && (
              <button style={{ ...S.btn('primary'), width: '100%', justifyContent: 'center', padding: '9px' }} onClick={handleActivate}>
                Activate for ₹{pricing?.premium}
              </button>
            )}
          </div>
        </div>

        {/* Coverage Details */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Coverage Details</div>
          {[
            { label: 'Max payout per event',  value: '₹200'              },
            { label: 'Rain trigger',          value: 'Rainfall > 30 mm/hr' },
            { label: 'AQI trigger',           value: 'AQI > 300'          },
            { label: 'Traffic trigger',       value: 'Congestion > 70%'   },
            { label: 'Payout speed',          value: 'Instant'            },
            { label: 'Coverage period',       value: '7 days'             },
          ].map((d, i) => (
            <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 5 ? `1px solid ${T.border}` : 'none' }}>
              <span style={{ fontSize: '13px', color: T.textMuted }}>{d.label}</span>
              <span style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{d.value}</span>
            </div>
          ))}
        </div>

        {/* Wallet */}
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={S.sectionTitle}>Wallet</span>
            <span style={{ fontSize: '18px', fontWeight: '700', color: T.text }}>₹{balance}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input style={{ ...S.input, marginBottom: 0, flex: 1 }} type="number" placeholder="Amount to add (₹)" value={addAmount} onChange={e => setAddAmount(e.target.value)} />
            <button style={S.btn('subtle')} onClick={handleAddFunds}>Add funds</button>
          </div>
          {balance < (pricing?.premium || 20) && !status?.active && (
            <div style={{ ...S.alert('warning'), marginTop: '10px' }}>⚠ Insufficient balance. Add at least ₹{pricing?.premium || 20}.</div>
          )}
        </div>

        {/* History */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Policy History</div>
          {history.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No policies yet</div>
          ) : history.map((p, i) => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: i < history.length - 1 ? `1px solid ${T.border}` : 'none' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>₹{p.premium_amount} premium</div>
                <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>
                  {new Date(p.coverage_start).toLocaleDateString()} → {new Date(p.coverage_end).toLocaleDateString()}
                </div>
              </div>
              <span style={S.badge(p.status === 'active' ? T.success : T.textMuted)}>{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
