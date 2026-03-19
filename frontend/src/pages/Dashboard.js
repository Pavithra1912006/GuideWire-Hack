import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { S, T, riskColor } from '../utils/styles';

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{ ...S.statCard(color), padding: '18px 20px' }}>
      <div style={S.statAccent(color)} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <span style={{ fontSize: '12px', color: T.textMuted, fontWeight: '500' }}>{label}</span>
        <span style={{ fontSize: '16px' }}>{icon}</span>
      </div>
      <div style={{ fontSize: '22px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>{value}</div>
      <div style={{ fontSize: '11px', color: T.textMuted }}>{sub}</div>
    </div>
  );
}

export default function Dashboard() {
  const [profile, setProfile]       = useState(null);
  const [disruption, setDisruption] = useState(null);
  const [claims, setClaims]         = useState([]);
  const [loading, setLoading]       = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [p, d, c] = await Promise.all([api.get('/workers/profile'), api.get('/disruptions/latest'), api.get('/claims')]);
      setProfile(p.data); setDisruption(d.data[0] || null); setClaims(c.data.slice(0, 5));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { const t = setInterval(fetchData, 30000); return () => clearInterval(t); }, [fetchData]);

  if (loading) return (
    <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: T.brand, margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '800' }}>G</div>
        <div style={{ fontSize: '13px', color: T.textMuted }}>Loading...</div>
      </div>
    </div>
  );

  const { worker, activePolicy, activeShift } = profile || {};
  const risk = disruption?.disruption_risk;
  const totalEarned = claims.reduce((s, c) => s + c.compensation_amount, 0);

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1080px', margin: '0 auto' }}>

        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
          <div>
            <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '4px' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <h1 style={{ fontSize: '20px', fontWeight: '700', color: T.text, letterSpacing: '-0.4px', marginBottom: '6px' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {worker?.name?.split(' ')[0]}
            </h1>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={S.badge(T.brand)}>{worker?.delivery_platform}</span>
              <span style={S.badge(T.textMuted)}>{worker?.city}</span>
              <span style={S.badge(T.textMuted)}>{worker?.work_type}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/shift" style={{ textDecoration: 'none' }}>
              <button style={{ ...S.btn(activeShift ? 'danger' : 'primary'), padding: '8px 16px' }}>
                {activeShift ? '◼ Stop Shift' : '▶ Start Shift'}
              </button>
            </Link>
            <Link to="/insurance" style={{ textDecoration: 'none' }}>
              <button style={S.btn('subtle')}>
                {activePolicy ? '◈ Insured' : '◈ Get Insured'}
              </button>
            </Link>
          </div>
        </div>

        {/* KPI Row */}
        <div style={{ ...S.grid(4, '12px'), marginBottom: '20px' }}>
          <StatCard label="Wallet Balance"   value={`₹${worker?.wallet_balance || 0}`}                                    sub="Available funds"                                                                                  color={T.brand}   icon="◈" />
          <StatCard label="Insurance"        value={activePolicy ? 'Active' : 'Inactive'}                                 sub={activePolicy ? `${Math.ceil((new Date(activePolicy.coverage_end)-new Date())/86400000)}d left` : 'Not activated'} color={activePolicy ? T.success : T.danger} icon="◉" />
          <StatCard label="Current Risk"     value={risk || '—'}                                                           sub={disruption ? `${disruption.city} · ${new Date(disruption.timestamp).toLocaleTimeString()}` : 'No data'} color={riskColor(risk)} icon="◬" />
          <StatCard label="Total Earned"     value={`₹${totalEarned}`}                                                    sub={`${claims.length} claim${claims.length !== 1 ? 's' : ''}`}                                      color={T.emerald} icon="◆" />
        </div>

        <div style={S.grid(2, '16px')}>
          {/* Left Column */}
          <div>
            {/* Live Conditions */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={S.sectionTitle}>Live Conditions</span>
                {disruption && <span style={S.badge(riskColor(risk))}><span style={{ ...S.dot(riskColor(risk)), width: '5px', height: '5px' }} />{risk} Risk</span>}
              </div>
              {disruption ? (
                <div>
                  <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '14px' }}>{disruption.city} · Updated {new Date(disruption.timestamp).toLocaleTimeString()}</div>
                  {[
                    { label: 'Rainfall',    value: `${disruption.rainfall?.toFixed(1)} mm/hr`, pct: Math.min((disruption.rainfall / 60) * 100, 100), color: T.sky     },
                    { label: 'Air Quality', value: `AQI ${disruption.aqi}`,                    pct: Math.min((disruption.aqi / 500) * 100, 100),      color: T.violet  },
                    { label: 'Traffic',     value: disruption.traffic_level?.toUpperCase(),    pct: Math.min(disruption.traffic_index, 100),           color: T.amber   },
                  ].map(r => (
                    <div key={r.label} style={{ marginBottom: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '12px', color: T.textMuted }}>{r.label}</span>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: T.text }}>{r.value}</span>
                      </div>
                      <div style={{ height: '3px', background: T.overlay, borderRadius: '2px' }}>
                        <div style={{ height: '100%', width: `${r.pct || 0}%`, background: r.color, borderRadius: '2px', transition: 'width 0.6s' }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '24px 0', textAlign: 'center', color: T.textMuted, fontSize: '13px' }}>
                  No disruption data · <Link to="/risk-map" style={{ color: T.brand, textDecoration: 'none' }}>Open Risk Map →</Link>
                </div>
              )}
            </div>

            {/* Payout Eligibility */}
            <div style={S.card}>
              <div style={S.sectionTitle}>Auto-Payout Eligibility</div>
              {[
                { label: 'Insurance policy active', ok: !!activePolicy },
                { label: 'Shift in progress',       ok: !!activeShift  },
                { label: 'High or Medium risk',      ok: risk === 'High' || risk === 'Medium' },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 2 ? `1px solid ${T.border}` : 'none' }}>
                  <span style={{ fontSize: '13px', color: r.ok ? T.text : T.textMuted }}>{r.label}</span>
                  <span style={S.badge(r.ok ? T.success : T.danger)}>{r.ok ? '✓ Met' : '✗ Not met'}</span>
                </div>
              ))}
              {!!activePolicy && !!activeShift && (risk === 'High' || risk === 'Medium') && (
                <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '8px', background: `${T.success}10`, border: `1px solid ${T.success}20`, fontSize: '12px', color: T.success }}>
                  All conditions met — payout will trigger automatically
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Quick Navigation */}
            <div style={S.card}>
              <div style={S.sectionTitle}>Quick Access</div>
              <div style={S.grid(2, '8px')}>
                {[
                  { to: '/ai-earnings', label: 'AI Insights',   desc: 'Earnings forecast',  icon: '◆', color: T.violet  },
                  { to: '/alerts',      label: 'Alerts & SOS',  desc: 'Risk notifications', icon: '◬', color: T.rose    },
                  { to: '/leaderboard', label: 'Leaderboard',   desc: 'Rankings & badges',  icon: '◇', color: T.amber   },
                  { to: '/risk-map',    label: 'Risk Map',      desc: 'Live disruptions',   icon: '◉', color: T.sky     },
                ].map(f => (
                  <Link key={f.to} to={f.to} style={{ textDecoration: 'none' }}>
                    <div style={{ padding: '14px', borderRadius: '8px', background: T.surface, border: `1px solid ${T.border}`, cursor: 'pointer', transition: 'border-color 0.15s' }}>
                      <div style={{ fontSize: '16px', color: f.color, marginBottom: '6px' }}>{f.icon}</div>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: T.text, marginBottom: '2px' }}>{f.label}</div>
                      <div style={{ fontSize: '11px', color: T.textMuted }}>{f.desc}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Claims */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={S.sectionTitle}>Recent Payouts</span>
                <Link to="/claims" style={{ fontSize: '12px', color: T.brand, textDecoration: 'none' }}>View all</Link>
              </div>
              {claims.length === 0 ? (
                <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>
                  No payouts yet — activate insurance and start a shift
                </div>
              ) : claims.map((c, i) => (
                <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < claims.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: T.success }}>+₹{c.compensation_amount}</div>
                    <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.trigger_reason}</div>
                  </div>
                  <div style={{ fontSize: '11px', color: T.textMuted }}>{new Date(c.created_at).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
