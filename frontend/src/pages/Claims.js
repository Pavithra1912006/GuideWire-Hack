import { useEffect, useState } from 'react';
import api from '../services/api';
import { S, T, riskColor } from '../utils/styles';

export default function Claims() {
  const [claims, setClaims]           = useState([]);
  const [disruptions, setDisruptions] = useState([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    Promise.all([api.get('/claims'), api.get('/disruptions/latest')])
      .then(([c, d]) => { setClaims(c.data); setDisruptions(d.data.slice(0, 5)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  const totalPayout = claims.reduce((s, c) => s + c.compensation_amount, 0);

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Claims</h1>
          <p style={S.pageSubtitle}>Automatic payouts — no manual action required</p>
        </div>

        {/* Stats */}
        <div style={{ ...S.grid(3, '12px'), marginBottom: '20px' }}>
          {[
            { label: 'Total Claims',   value: claims.length,                                                       color: T.brand   },
            { label: 'Total Received', value: `₹${totalPayout}`,                                                   color: T.success },
            { label: 'Avg Payout',     value: claims.length ? `₹${Math.round(totalPayout / claims.length)}` : '₹0', color: T.sky    },
          ].map(s => (
            <div key={s.label} style={{ ...S.statCard(s.color), padding: '18px 20px' }}>
              <div style={S.statAccent(s.color)} />
              <div style={{ fontSize: '22px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: T.textMuted }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div style={S.card}>
          <div style={S.sectionTitle}>How Auto-Payout Works</div>
          <div style={S.grid(3, '10px')}>
            {[
              { step: '01', title: 'Activate Insurance', desc: 'Pay ₹15–30/week based on risk' },
              { step: '02', title: 'Start Your Shift',   desc: 'Begin your delivery shift'      },
              { step: '03', title: 'Auto Payout',        desc: '₹200 credited on disruption'    },
            ].map(s => (
              <div key={s.step} style={{ padding: '14px', background: T.surface, borderRadius: '8px', border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: T.brand, marginBottom: '6px', letterSpacing: '0.5px' }}>{s.step}</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: T.text, marginBottom: '3px' }}>{s.title}</div>
                <div style={{ fontSize: '12px', color: T.textMuted }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Disruptions */}
        {disruptions.length > 0 && (
          <div style={S.card}>
            <div style={S.sectionTitle}>Recent Disruption Events</div>
            {disruptions.map((d, i) => (
              <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: i < disruptions.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{d.city}</span>
                    <span style={S.badge(riskColor(d.disruption_risk))}>{d.disruption_risk}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: T.textMuted }}>
                    Rain {d.rainfall?.toFixed(0)}mm · AQI {d.aqi} · Traffic {d.traffic_level} · {new Date(d.timestamp).toLocaleString()}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {d.disruption_risk !== 'Low' ? <span style={{ fontSize: '13px', fontWeight: '600', color: T.success }}>₹200</span> : <span style={{ fontSize: '12px', color: T.textMuted }}>—</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Claims History */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Claims History</div>
          {claims.length === 0 ? (
            <div style={{ padding: '32px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>
              No claims yet — activate insurance and start a shift to become eligible
            </div>
          ) : claims.map((c, i) => (
            <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < claims.length - 1 ? `1px solid ${T.border}` : 'none' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: T.success, marginBottom: '3px' }}>+₹{c.compensation_amount}</div>
                <div style={{ fontSize: '11px', color: T.textMuted, maxWidth: '400px' }}>{c.trigger_reason}</div>
                <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>{new Date(c.created_at).toLocaleString()}</div>
              </div>
              <span style={S.badge(T.success)}>Paid</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
