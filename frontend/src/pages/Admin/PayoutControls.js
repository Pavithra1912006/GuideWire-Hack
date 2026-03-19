import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../../services/api';
import { S, T } from '../../utils/styles';

export default function PayoutControls() {
  const [analytics, setAnalytics] = useState(null);
  const [cfg, setCfg]             = useState(null);
  const [form, setForm]           = useState({});
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [msg, setMsg]             = useState('');

  useEffect(() => {
    Promise.all([api.get('/payouts/analytics'), api.get('/payouts/config')])
      .then(([a, c]) => {
        setAnalytics(a.data);
        setCfg(c.data);
        setForm({
          max_payouts_per_month: c.data.max_payouts_per_month,
          cooldown_days:         c.data.cooldown_days,
          max_weekly_payouts:    c.data.max_weekly_payouts,
          min_shift_hours:       c.data.min_shift_hours,
          gps_radius_km:         c.data.gps_radius_km,
          monthly_fund_limit:    c.data.monthly_fund_limit,
          trigger_only_high_risk: c.data.trigger_only_high_risk,
          payout_Medium:         c.data.payout_tiers?.Medium  || 100,
          payout_High:           c.data.payout_tiers?.High    || 200,
          payout_Extreme:        c.data.payout_tiers?.Extreme || 300,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true); setMsg('');
    try {
      await api.put('/payouts/config', {
        max_payouts_per_month:  Number(form.max_payouts_per_month),
        cooldown_days:          Number(form.cooldown_days),
        max_weekly_payouts:     Number(form.max_weekly_payouts),
        min_shift_hours:        Number(form.min_shift_hours),
        gps_radius_km:          Number(form.gps_radius_km),
        monthly_fund_limit:     Number(form.monthly_fund_limit),
        trigger_only_high_risk: form.trigger_only_high_risk,
        payout_tiers: { Medium: Number(form.payout_Medium), High: Number(form.payout_High), Extreme: Number(form.payout_Extreme) },
      });
      setMsg('Configuration saved successfully');
    } catch (err) { setMsg('Error: ' + (err.response?.data?.message || 'Failed')); }
    finally { setSaving(false); }
  };

  const set = k => e => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  const tt = { background: T.card, border: `1px solid ${T.border}`, color: T.text, borderRadius: '8px', fontSize: '12px' };
  const tierData = analytics?.tierBreakdown?.map(t => ({ name: t._id, count: t.count, total: t.total })) || [];
  const blockData = analytics?.blockReasons?.map(b => ({ name: b._id?.split(' ').slice(0, 3).join(' ') || 'Unknown', count: b.count })) || [];
  const fundPct = analytics?.thisMonth?.fundUsedPct || 0;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Payout Controls</h1>
          <p style={S.pageSubtitle}>Configure smart payout rules and monitor fund health</p>
        </div>

        {msg && <div style={S.alert(msg.includes('Error') ? 'error' : 'success')}><span>{msg.includes('Error') ? '⚠' : '✓'}</span>{msg}</div>}

        {/* Analytics KPIs */}
        <div style={{ ...S.grid(4, '12px'), marginBottom: '20px' }}>
          {[
            { label: 'Total Approved',  value: analytics?.total?.approved,                                                    color: T.success },
            { label: 'Total Blocked',   value: analytics?.total?.blocked,                                                     color: T.danger  },
            { label: 'Block Rate',      value: `${analytics?.total?.blockRate}%`,                                             color: T.warning },
            { label: 'Month Spend',     value: `₹${analytics?.thisMonth?.spend?.toLocaleString()}`,                           color: T.brand   },
          ].map(s => (
            <div key={s.label} style={{ ...S.statCard(s.color), padding: '18px 20px' }}>
              <div style={S.statAccent(s.color)} />
              <div style={{ fontSize: '22px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: T.textMuted }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Fund Health */}
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={S.sectionTitle}>Monthly Fund Health</span>
            <span style={{ fontSize: '12px', color: fundPct > 80 ? T.danger : T.textMuted }}>
              ₹{analytics?.thisMonth?.spend?.toLocaleString()} / ₹{analytics?.thisMonth?.fundLimit?.toLocaleString()} ({fundPct}%)
            </span>
          </div>
          <div style={{ height: '6px', background: T.overlay, borderRadius: '3px' }}>
            <div style={{ height: '100%', width: `${fundPct}%`, background: fundPct > 80 ? T.danger : fundPct > 60 ? T.warning : T.success, borderRadius: '3px', transition: 'width 0.5s' }} />
          </div>
          {fundPct > 80 && <div style={{ ...S.alert('error'), marginTop: '10px' }}>⚠ Fund usage critical — consider reducing payout amounts or caps</div>}
        </div>

        <div style={S.grid(2, '16px')}>
          {/* Tier Breakdown Chart */}
          <div style={S.card}>
            <div style={S.sectionTitle}>Payouts by Tier</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={tierData} barSize={36}>
                <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tt} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {tierData.map((e, i) => <Cell key={i} fill={[T.warning, T.danger, T.rose][i] || T.brand} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Block Reasons Chart */}
          <div style={S.card}>
            <div style={S.sectionTitle}>Top Block Reasons</div>
            {blockData.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No blocked payouts yet</div>
            ) : blockData.map((b, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < blockData.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <span style={{ fontSize: '12px', color: T.textMuted, flex: 1, marginRight: '12px' }}>{b.name}</span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: T.danger }}>{b.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Config Form */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Payout Configuration</div>

          <div style={S.grid(3, '16px')}>
            {/* Caps */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: T.textSub, marginBottom: '12px', paddingBottom: '8px', borderBottom: `1px solid ${T.border}` }}>Caps & Limits</div>
              <label style={S.label}>Max payouts / month</label>
              <input style={S.input} type="number" min="1" max="10" value={form.max_payouts_per_month} onChange={set('max_payouts_per_month')} />
              <label style={S.label}>Max payouts / week</label>
              <input style={S.input} type="number" min="1" max="5"  value={form.max_weekly_payouts}    onChange={set('max_weekly_payouts')} />
              <label style={S.label}>Monthly fund limit (₹)</label>
              <input style={S.input} type="number" min="1000"       value={form.monthly_fund_limit}    onChange={set('monthly_fund_limit')} />
            </div>

            {/* Timing */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: T.textSub, marginBottom: '12px', paddingBottom: '8px', borderBottom: `1px solid ${T.border}` }}>Timing & Validation</div>
              <label style={S.label}>Cooldown period (days)</label>
              <input style={S.input} type="number" min="1" max="30" value={form.cooldown_days}      onChange={set('cooldown_days')} />
              <label style={S.label}>Min shift duration (hours)</label>
              <input style={S.input} type="number" min="0" max="12" value={form.min_shift_hours}    onChange={set('min_shift_hours')} />
              <label style={S.label}>GPS radius (km)</label>
              <input style={S.input} type="number" min="1" max="50" value={form.gps_radius_km}      onChange={set('gps_radius_km')} />
            </div>

            {/* Payout Amounts */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: T.textSub, marginBottom: '12px', paddingBottom: '8px', borderBottom: `1px solid ${T.border}` }}>Payout Amounts (₹)</div>
              <label style={S.label}>Medium risk payout</label>
              <input style={S.input} type="number" min="0" value={form.payout_Medium}  onChange={set('payout_Medium')} />
              <label style={S.label}>High risk payout</label>
              <input style={S.input} type="number" min="0" value={form.payout_High}    onChange={set('payout_High')} />
              <label style={S.label}>Extreme risk payout</label>
              <input style={S.input} type="number" min="0" value={form.payout_Extreme} onChange={set('payout_Extreme')} />
            </div>
          </div>

          {/* Trigger Toggle */}
          <div style={{ padding: '14px', background: T.surface, borderRadius: '8px', border: `1px solid ${T.border}`, marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '500', color: T.text, marginBottom: '2px' }}>High risk only trigger</div>
              <div style={{ fontSize: '12px', color: T.textMuted }}>When ON: Medium risk generates alerts only, no payout. When OFF: Medium also triggers payout.</div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.trigger_only_high_risk} onChange={set('trigger_only_high_risk')} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
              <span style={{ fontSize: '12px', color: form.trigger_only_high_risk ? T.success : T.textMuted, fontWeight: '600' }}>
                {form.trigger_only_high_risk ? 'ON' : 'OFF'}
              </span>
            </label>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
            <button style={{ ...S.btn('primary'), padding: '10px 24px', fontWeight: '600' }} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
            <button style={S.btn('ghost')} onClick={() => window.location.reload()}>Reset</button>
          </div>
        </div>
      </div>
    </div>
  );
}
