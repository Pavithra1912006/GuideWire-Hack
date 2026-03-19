import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { S, T } from '../utils/styles';

export default function Wallet() {
  const [wallet, setWallet]       = useState({ balance: 0, transactions: [] });
  const [loading, setLoading]     = useState(true);
  const [addAmount, setAddAmount] = useState('');
  const [msg, setMsg]             = useState('');

  const fetchData = () => api.get('/workers/wallet').then(r => setWallet(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetchData(); }, []);

  const handleAdd = async () => {
    if (!addAmount || isNaN(addAmount) || Number(addAmount) <= 0) return;
    try { await api.post('/insurance/add-funds', { amount: Number(addAmount) }); setMsg(`₹${addAmount} added`); setAddAmount(''); fetchData(); }
    catch (err) { setMsg('Failed: ' + (err.response?.data?.message || 'Error')); }
  };

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  const chartData = wallet.transactions.slice(0, 10).reverse().map(t => ({
    date: new Date(t.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    amount: t.amount, type: t.type,
  }));
  const totalCredits = wallet.transactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const totalDebits  = wallet.transactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Wallet</h1>
          <p style={S.pageSubtitle}>Manage your balance and transactions</p>
        </div>

        {msg && <div style={S.alert(msg.includes('Failed') ? 'error' : 'success')}><span>{msg.includes('Failed') ? '⚠' : '✓'}</span>{msg}</div>}

        {/* Balance */}
        <div style={{ ...S.card, padding: '24px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '6px' }}>Available balance</div>
              <div style={{ fontSize: '36px', fontWeight: '700', color: T.text, letterSpacing: '-1px' }}>₹{wallet.balance}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input style={{ ...S.input, marginBottom: 0, width: '130px' }} type="number" placeholder="Amount" value={addAmount} onChange={e => setAddAmount(e.target.value)} />
              <button style={S.btn('primary')} onClick={handleAdd}>Add funds</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '20px', marginTop: '16px', paddingTop: '16px', borderTop: `1px solid ${T.border}` }}>
            <div><span style={{ fontSize: '13px', fontWeight: '600', color: T.success }}>+₹{totalCredits}</span><span style={{ fontSize: '12px', color: T.textMuted, marginLeft: '6px' }}>received</span></div>
            <div><span style={{ fontSize: '13px', fontWeight: '600', color: T.danger }}>-₹{totalDebits}</span><span style={{ fontSize: '12px', color: T.textMuted, marginLeft: '6px' }}>spent</span></div>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div style={S.card}>
            <div style={S.sectionTitle}>Transaction History</div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.brand} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={T.brand} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, color: T.text, borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="amount" stroke={T.brand} strokeWidth={1.5} fill="url(#wGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Transactions */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Recent Transactions</div>
          {wallet.transactions.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No transactions yet</div>
          ) : wallet.transactions.map((t, i) => (
            <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: i < wallet.transactions.length - 1 ? `1px solid ${T.border}` : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: t.type === 'credit' ? `${T.success}15` : `${T.danger}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                  {t.type === 'credit' ? '↑' : '↓'}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{t.description}</div>
                  <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '1px' }}>{new Date(t.timestamp).toLocaleString()}</div>
                </div>
              </div>
              <span style={{ fontSize: '13px', fontWeight: '600', color: t.type === 'credit' ? T.success : T.danger }}>
                {t.type === 'credit' ? '+' : '-'}₹{t.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
