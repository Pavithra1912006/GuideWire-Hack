import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter } from 'recharts';
import api from '../../services/api';
import { S, T } from '../../utils/styles';

export default function FraudAnalytics() {
  const [workers, setWorkers] = useState([]);
  const [claims, setClaims]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/admin/workers'), api.get('/admin/claims')])
      .then(([w, c]) => { setWorkers(w.data); setClaims(c.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: T.orange }}>Analyzing fraud patterns...</span></div>;

  // Fraud analysis
  const claimsByWorker = workers.map(w => {
    const wClaims = claims.filter(c => c.worker_id?._id === w._id || c.worker_id === w._id);
    const claimDates = wClaims.map(c => new Date(c.created_at).toDateString());
    const dupDates   = claimDates.filter((d, i) => claimDates.indexOf(d) !== i);
    const rapidClaims = wClaims.filter((c, i) => {
      if (i === 0) return false;
      const prev = new Date(wClaims[i - 1].created_at);
      const curr = new Date(c.created_at);
      return (curr - prev) < 3600000; // < 1 hour apart
    });
    const riskScore = (dupDates.length * 30) + (rapidClaims.length * 20) + (wClaims.length > 5 ? 10 : 0);
    return { ...w, totalClaims: wClaims.length, dupDates: dupDates.length, rapidClaims: rapidClaims.length, riskScore: Math.min(riskScore, 100), flagged: riskScore > 40 };
  }).sort((a, b) => b.riskScore - a.riskScore);

  const flagged    = claimsByWorker.filter(w => w.flagged);
  const claimChart = claimsByWorker.slice(0, 8).map(w => ({ name: w.name?.split(' ')[0], claims: w.totalClaims, risk: w.riskScore }));
  const tt = { background: T.card, border: `1px solid ${T.border}`, color: T.text, borderRadius: '8px', fontSize: '12px' };

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={S.pageTitle}>🔍 Fraud Analytics</h1>
        <p style={{ color: T.textMuted, fontSize: '14px', marginBottom: '24px' }}>AI-powered anomaly detection and suspicious pattern analysis</p>

        {/* Summary */}
        <div style={{ ...S.grid(4), marginBottom: '22px' }}>
          {[
            { label: 'Total Workers',   value: workers.length,                                    icon: '👥', color: T.orange },
            { label: 'Flagged Workers', value: flagged.length,                                    icon: '🚩', color: T.red    },
            { label: 'Total Claims',    value: claims.length,                                     icon: '📋', color: T.blue   },
            { label: 'Fraud Risk Rate', value: `${workers.length ? Math.round((flagged.length / workers.length) * 100) : 0}%`, icon: '⚠️', color: T.yellow },
          ].map(s => (
            <div key={s.label} style={{ ...S.statCard(s.color), position: 'relative', overflow: 'hidden' }}>
              <div style={S.statAccent(s.color)} />
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontSize: '22px', fontWeight: '900', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={S.grid(2)}>
          {/* Claims per Worker Chart */}
          <div style={S.card}>
            <div style={S.title}>📊 Claims per Worker</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={claimChart} barSize={28}>
                <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tt} />
                <Bar dataKey="claims" radius={[5, 5, 0, 0]}>
                  {claimChart.map((e, i) => <Cell key={i} fill={e.risk > 40 ? T.red : T.teal} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Risk Score Chart */}
          <div style={S.card}>
            <div style={S.title}>🎯 Fraud Risk Scores</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={claimChart} barSize={28}>
                <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={tt} formatter={v => [`${v}/100`, 'Risk Score']} />
                <Bar dataKey="risk" radius={[5, 5, 0, 0]}>
                  {claimChart.map((e, i) => <Cell key={i} fill={e.risk > 60 ? T.red : e.risk > 30 ? T.yellow : T.teal} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Flagged Workers */}
        <div style={S.card}>
          <div style={S.title}>🚩 Flagged Workers ({flagged.length})</div>
          {flagged.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px', color: T.textMuted }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
              <p>No suspicious activity detected.</p>
            </div>
          ) : flagged.map(w => (
            <div key={w._id} style={{ padding: '14px', background: `${T.red}08`, border: `1px solid ${T.red}20`, borderRadius: '10px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '14px' }}>{w.name} <span style={S.badge(T.orange)}>{w.delivery_platform}</span></div>
                  <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '4px' }}>{w.city} · {w.phone}</div>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '12px' }}>
                    <span style={{ color: T.red }}>⚠️ {w.totalClaims} total claims</span>
                    {w.dupDates > 0 && <span style={{ color: T.red }}>🔁 {w.dupDates} duplicate dates</span>}
                    {w.rapidClaims > 0 && <span style={{ color: T.yellow }}>⚡ {w.rapidClaims} rapid claims</span>}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: '900', color: w.riskScore > 60 ? T.red : T.yellow }}>{w.riskScore}/100</div>
                  <div style={{ fontSize: '11px', color: T.textMuted }}>Risk Score</div>
                  <div style={{ marginTop: '6px', height: '4px', width: '80px', background: T.surface, borderRadius: '2px' }}>
                    <div style={{ height: '100%', width: `${w.riskScore}%`, background: w.riskScore > 60 ? T.red : T.yellow, borderRadius: '2px' }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* All Workers Risk Table */}
        <div style={S.card}>
          <div style={S.title}>📋 All Workers Risk Analysis</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {['Worker','Platform','City','Claims','Dup Dates','Rapid Claims','Risk Score','Status'].map(h => (
                    <th key={h} style={{ padding: '10px 10px', textAlign: 'left', color: T.textMuted, fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {claimsByWorker.map(w => (
                  <tr key={w._id} style={{ borderBottom: `1px solid ${T.border}`, background: w.flagged ? `${T.red}05` : 'transparent' }}>
                    <td style={{ padding: '11px 10px', fontWeight: '600' }}>{w.name}</td>
                    <td style={{ padding: '11px 10px' }}><span style={S.badge(T.orange)}>{w.delivery_platform}</span></td>
                    <td style={{ padding: '11px 10px', color: T.textSub }}>{w.city}</td>
                    <td style={{ padding: '11px 10px', fontWeight: '700', color: T.teal }}>{w.totalClaims}</td>
                    <td style={{ padding: '11px 10px', color: w.dupDates > 0 ? T.red : T.textMuted }}>{w.dupDates}</td>
                    <td style={{ padding: '11px 10px', color: w.rapidClaims > 0 ? T.yellow : T.textMuted }}>{w.rapidClaims}</td>
                    <td style={{ padding: '11px 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ height: '4px', width: '50px', background: T.surface, borderRadius: '2px' }}>
                          <div style={{ height: '100%', width: `${w.riskScore}%`, background: w.riskScore > 60 ? T.red : w.riskScore > 30 ? T.yellow : T.teal, borderRadius: '2px' }} />
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: w.riskScore > 60 ? T.red : w.riskScore > 30 ? T.yellow : T.teal }}>{w.riskScore}</span>
                      </div>
                    </td>
                    <td style={{ padding: '11px 10px' }}>
                      <span style={S.badge(w.flagged ? T.red : T.teal)}>{w.flagged ? '🚩 Flagged' : '✓ Clean'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
