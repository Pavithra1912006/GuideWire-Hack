import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import { S, T, riskColor } from '../../utils/styles';

const TABS = ['overview', 'workers', 'claims', 'disruptions'];

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null);
  const [workers, setWorkers] = useState([]);
  const [claims, setClaims]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('overview');

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/workers'), api.get('/admin/claims')])
      .then(([s, w, c]) => { setStats(s.data); setWorkers(w.data); setClaims(c.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: '13px', color: T.textMuted }}>Loading admin data...</span>
    </div>
  );

  const tt = { background: T.card, border: `1px solid ${T.border}`, color: T.text, borderRadius: '8px', fontSize: '12px' };

  const riskPie = [
    { name: 'High',   value: stats?.riskZoneBreakdown?.High   || 0, color: T.danger  },
    { name: 'Medium', value: stats?.riskZoneBreakdown?.Medium || 0, color: T.warning },
    { name: 'Low',    value: stats?.riskZoneBreakdown?.Low    || 0, color: T.success },
  ];

  const fundData = [
    { name: 'Premiums', v: stats?.totalPremiumsCollected || 0 },
    { name: 'Payouts',  v: stats?.totalPayouts           || 0 },
    { name: 'Balance',  v: stats?.insuranceFundBalance   || 0 },
  ];

  const platformData = Object.entries(
    workers.reduce((a, w) => { a[w.delivery_platform] = (a[w.delivery_platform] || 0) + 1; return a; }, {})
  ).map(([name, v]) => ({ name, v }));

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
          <div>
            <h1 style={S.pageTitle}>Admin Dashboard</h1>
            <p style={S.pageSubtitle}>Platform analytics, worker management & fund monitoring</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/admin/fraud" style={{ textDecoration: 'none' }}>
              <button style={S.btn('ghost')}>Fraud Analytics</button>
            </Link>
            <Link to="/admin/payouts" style={{ textDecoration: 'none' }}>
              <button style={S.btn('subtle')}>Payout Controls</button>
            </Link>
            <span style={S.badge(T.violet)}>Admin</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '2px', marginBottom: '24px', background: T.surface, padding: '4px', borderRadius: '8px', width: 'fit-content', border: `1px solid ${T.border}` }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ ...S.pill(tab === t, T.brand), textTransform: 'capitalize', padding: '6px 16px', fontSize: '12px' }}>
              {t}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            {/* KPI Cards */}
            <div style={{ ...S.grid(4, '12px'), marginBottom: '20px' }}>
              {[
                { label: 'Total Workers',   value: stats?.totalWorkers,                    color: T.brand   },
                { label: 'Active Policies', value: stats?.activePolicies,                  color: T.success },
                { label: 'Claims Paid',     value: stats?.totalClaims,                     color: T.warning },
                { label: 'Fund Balance',    value: `₹${stats?.insuranceFundBalance || 0}`, color: T.violet  },
              ].map(s => (
                <div key={s.label} style={{ ...S.statCard(s.color), padding: '18px 20px' }}>
                  <div style={S.statAccent(s.color)} />
                  <div style={{ fontSize: '24px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>{s.value}</div>
                  <div style={{ fontSize: '11px', color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={S.grid(2, '16px')}>
              {/* Fund Chart */}
              <div style={S.card}>
                <div style={S.sectionTitle}>Insurance Fund</div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={fundData} barSize={36}>
                    <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tt} />
                    <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                      {fundData.map((e, i) => <Cell key={i} fill={[T.success, T.danger, T.brand][i]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Risk Pie */}
              <div style={S.card}>
                <div style={S.sectionTitle}>Risk Zone Breakdown</div>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={riskPie} cx="50%" cy="50%" outerRadius={70} innerRadius={30} dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''} labelLine={false}>
                      {riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tt} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Platform Chart */}
              <div style={S.card}>
                <div style={S.sectionTitle}>Workers by Platform</div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={platformData} barSize={36}>
                    <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tt} />
                    <Bar dataKey="v" fill={T.brand} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Disruptions */}
              <div style={S.card}>
                <div style={S.sectionTitle}>Recent Disruptions</div>
                {(stats?.recentDisruptions || []).length === 0
                  ? <p style={{ fontSize: '13px', color: T.textMuted, padding: '16px 0' }}>No disruptions yet.</p>
                  : (stats?.recentDisruptions || []).slice(0, 6).map((d, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < 5 ? `1px solid ${T.border}` : 'none' }}>
                      <div>
                        <span style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{d.city}</span>
                        <span style={{ fontSize: '11px', color: T.textMuted, marginLeft: '8px' }}>{new Date(d.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <span style={S.badge(riskColor(d.disruption_risk))}>{d.disruption_risk}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </>
        )}

        {/* WORKERS */}
        {tab === 'workers' && (
          <div style={S.card}>
            <div style={{ ...S.sectionTitle, marginBottom: '16px' }}>Registered Workers ({workers.length})</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                    {['Name', 'Phone', 'Platform', 'City', 'Vehicle', 'Wallet', 'Joined'].map(h => (
                      <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: T.textMuted, fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w, i) => (
                    <tr key={w._id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? 'transparent' : `${T.surface}50` }}>
                      <td style={{ padding: '11px 12px', fontWeight: '600', color: T.text }}>{w.name}</td>
                      <td style={{ padding: '11px 12px', color: T.textMuted }}>{w.phone}</td>
                      <td style={{ padding: '11px 12px' }}><span style={S.badge(T.brand)}>{w.delivery_platform}</span></td>
                      <td style={{ padding: '11px 12px', color: T.textSub }}>{w.city}</td>
                      <td style={{ padding: '11px 12px', color: T.textMuted }}>{w.work_type}</td>
                      <td style={{ padding: '11px 12px', fontWeight: '700', color: T.success }}>₹{w.wallet_balance}</td>
                      <td style={{ padding: '11px 12px', color: T.textMuted, fontSize: '12px' }}>{new Date(w.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CLAIMS */}
        {tab === 'claims' && (
          <div style={S.card}>
            <div style={{ ...S.sectionTitle, marginBottom: '16px' }}>All Claims ({claims.length})</div>
            {claims.length === 0 ? (
              <div style={{ padding: '32px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No claims yet.</div>
            ) : claims.map((c, i) => (
              <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '12px 0', borderBottom: i < claims.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: T.text }}>{c.worker_id?.name}</span>
                    <span style={S.badge(T.brand)}>{c.worker_id?.delivery_platform}</span>
                    <span style={S.badge(c.claim_status === 'approved' ? T.success : T.danger)}>{c.claim_status}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: T.textMuted }}>{c.trigger_reason}</div>
                  <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>{new Date(c.created_at).toLocaleString()}</div>
                </div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: T.success, flexShrink: 0, paddingLeft: '16px' }}>
                  {c.compensation_amount > 0 ? `₹${c.compensation_amount}` : '—'}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DISRUPTIONS */}
        {tab === 'disruptions' && (
          <div style={S.card}>
            <div style={{ ...S.sectionTitle, marginBottom: '16px' }}>Disruption Events</div>
            {(stats?.recentDisruptions || []).length === 0 ? (
              <div style={{ padding: '32px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No disruption events recorded yet.</div>
            ) : stats.recentDisruptions.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: i < stats.recentDisruptions.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{d.city}</span>
                    <span style={S.badge(riskColor(d.disruption_risk))}>{d.disruption_risk}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: T.textMuted }}>
                    Rain {d.rainfall?.toFixed(0)}mm · AQI {d.aqi} · Traffic {d.traffic_level} · {new Date(d.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
