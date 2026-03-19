import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';
import { S, T, riskColor } from '../utils/styles';

export default function EarningsPrediction() {
  const [data, setData]         = useState(null);
  const [rec, setRec]           = useState(null);
  const [carbon, setCarbon]     = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/earnings'),
      api.get('/analytics/shift-recommendation'),
      api.get('/analytics/carbon'),
    ]).then(([e, r, c]) => { setData(e.data); setRec(r.data); setCarbon(c.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: T.orange }}>Loading AI predictions...</span></div>;

  const tt = { background: T.card, border: `1px solid ${T.border}`, color: T.text, borderRadius: '8px', fontSize: '12px' };

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={S.pageTitle}>🧠 AI Earnings Intelligence</h1>
        <p style={{ color: T.textMuted, fontSize: '14px', marginBottom: '24px' }}>Predictive analytics powered by your shift history and live risk data</p>

        {/* Today's Prediction Hero */}
        <div style={{ background: T.card, borderRadius: '16px', padding: '28px', border: `1px solid ${T.border}`, marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '12px', color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' }}>Today's Expected Earning</div>
            <div style={{ fontSize: '52px', fontWeight: '900', color: T.orange, letterSpacing: '-2px' }}>₹{data?.todayEarning}</div>
            <div style={{ fontSize: '13px', color: T.textMuted, marginTop: '6px' }}>Based on {data?.totalShifts} past shifts · Avg ₹{data?.avgDailyIncome}/day</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
            <div style={{ background: T.surface, borderRadius: '12px', padding: '14px 20px', textAlign: 'center', border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: '20px', fontWeight: '800', color: T.teal }}>₹{data?.totalClaimEarnings}</div>
              <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>Insurance Earned</div>
            </div>
            <div style={{ background: T.surface, borderRadius: '12px', padding: '14px 20px', textAlign: 'center', border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: '20px', fontWeight: '800', color: T.blue }}>{data?.totalShifts}</div>
              <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>Total Shifts</div>
            </div>
          </div>
        </div>

        {/* 7-Day Forecast Chart */}
        <div style={S.card}>
          <div style={S.title}>📈 7-Day Earnings Forecast</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.forecast} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="earningGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.orange} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={T.orange} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="day" tick={{ fill: T.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt} formatter={(v) => [`₹${v}`, 'Predicted']} />
              <Area type="monotone" dataKey="predicted" stroke={T.orange} strokeWidth={2.5} fill="url(#earningGrad)" dot={{ fill: T.orange, r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            {data?.forecast?.map(f => (
              <div key={f.day} style={{ flex: 1, minWidth: '80px', background: T.surface, borderRadius: '8px', padding: '8px', textAlign: 'center', border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: '11px', color: T.textMuted }}>{f.day}</div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: T.orange, marginTop: '2px' }}>₹{f.predicted}</div>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: riskColor(f.risk), margin: '4px auto 0' }} />
              </div>
            ))}
          </div>
        </div>

        <div style={S.grid(2)}>
          {/* Shift Recommendation */}
          <div style={S.card}>
            <div style={S.title}>🎯 Smart Shift Recommendation</div>
            <div style={{ padding: '14px', background: `${T.teal}10`, border: `1px solid ${T.teal}25`, borderRadius: '10px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '4px' }}>Best Time to Work</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: T.teal }}>{rec?.bestTimeToWork}</div>
            </div>
            <div style={{ padding: '14px', background: `${T.red}10`, border: `1px solid ${T.red}25`, borderRadius: '10px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '4px' }}>Avoid This Window</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: T.red }}>{rec?.avoidTime}</div>
            </div>
            <div style={{ padding: '12px', background: T.surface, borderRadius: '10px', border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '8px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Demand — {rec?.city}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: rec?.currentDemand === 'High' ? T.teal : rec?.currentDemand === 'Medium' ? T.yellow : T.textMuted }} />
                <span style={{ fontSize: '15px', fontWeight: '700', color: rec?.currentDemand === 'High' ? T.teal : rec?.currentDemand === 'Medium' ? T.yellow : T.textMuted }}>{rec?.currentDemand} Demand</span>
              </div>
            </div>
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {rec?.tips?.map((tip, i) => (
                <div key={i} style={{ fontSize: '13px', color: T.textSub, padding: '8px 12px', background: T.surface, borderRadius: '8px', border: `1px solid ${T.border}` }}>{tip}</div>
              ))}
            </div>
          </div>

          {/* Carbon Footprint */}
          <div style={S.card}>
            <div style={S.title}>🌱 Carbon Footprint Tracker</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
              {[
                { label: 'Total KM',    value: `${carbon?.totalKm} km`,    icon: '🛣️', color: T.blue   },
                { label: 'CO₂ Emitted', value: `${carbon?.totalCO2} kg`,   icon: '💨', color: T.red    },
                { label: 'Trees Needed',value: `${carbon?.treesNeeded}`,    icon: '🌳', color: T.teal   },
                { label: 'Eco Score',   value: `${carbon?.ecoScore}/100`,   icon: '♻️', color: T.orange },
              ].map(s => (
                <div key={s.label} style={{ background: T.surface, borderRadius: '10px', padding: '12px', border: `1px solid ${T.border}`, textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', marginBottom: '4px' }}>{s.icon}</div>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '12px', background: `${T.teal}10`, border: `1px solid ${T.teal}25`, borderRadius: '10px' }}>
              <div style={{ fontSize: '12px', color: T.teal, fontWeight: '700', marginBottom: '4px' }}>Vehicle: {carbon?.vehicle?.toUpperCase()}</div>
              {carbon?.vehicle === 'cycle' || carbon?.vehicle === 'foot'
                ? <div style={{ fontSize: '13px', color: T.textSub }}>🌟 Zero emissions! You are an eco-hero.</div>
                : <div style={{ fontSize: '13px', color: T.textSub }}>Consider switching to cycle for zero emissions and better eco score.</div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
