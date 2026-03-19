import { useEffect, useState } from 'react';
import api from '../services/api';
import { S, T, riskColor } from '../utils/styles';

function CheckRow({ label, ok, detail }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${T.border}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: ok ? `${T.success}20` : `${T.danger}15`, border: `1px solid ${ok ? T.success : T.danger}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: ok ? T.success : T.danger, flexShrink: 0 }}>
          {ok ? '✓' : '✗'}
        </div>
        <span style={{ fontSize: '13px', color: ok ? T.text : T.textMuted }}>{label}</span>
      </div>
      <span style={{ fontSize: '11px', color: T.textMuted }}>{detail}</span>
    </div>
  );
}

function UsageBar({ used, max, label, color = T.brand }) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const full = used >= max;
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: T.textMuted }}>{label}</span>
        <span style={{ fontSize: '12px', fontWeight: '600', color: full ? T.danger : T.text }}>{used} / {max} used</span>
      </div>
      <div style={{ height: '4px', background: T.overlay, borderRadius: '2px' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: full ? T.danger : color, borderRadius: '2px', transition: 'width 0.4s' }} />
      </div>
    </div>
  );
}

export default function PayoutStatus() {
  const [status, setStatus]   = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/payouts/eligibility'), api.get('/payouts/history')])
      .then(([e, h]) => { setStatus(e.data); setHistory(h.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  const { eligible, checks = [], cfg = {}, monthPayouts, maxMonthPayouts, weekPayouts, maxWeekPayouts, cooldownDays, nextEligible, currentTier, currentAmount } = status || {};

  const tierColor = { Medium: T.warning, High: T.danger, Extreme: T.rose }[currentTier] || T.textMuted;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Payout Status</h1>
          <p style={S.pageSubtitle}>Real-time eligibility tracking and payout history</p>
        </div>

        {/* Eligibility Hero */}
        <div style={{ ...S.card, padding: '24px', marginBottom: '16px', border: `1px solid ${eligible ? T.success : T.danger}25` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <div style={{ ...S.dot(eligible ? T.success : T.danger) }} />
                <span style={{ fontSize: '11px', fontWeight: '700', color: eligible ? T.success : T.danger, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {eligible ? 'Eligible for Payout' : 'Not Eligible'}
                </span>
              </div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: T.text, letterSpacing: '-0.5px', marginBottom: '4px' }}>
                {eligible ? `₹${currentAmount}` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: T.textMuted }}>
                {eligible ? `${currentTier} tier payout ready` : checks.find(c => !c.ok)?.detail || 'Check conditions below'}
              </div>
            </div>
            {currentTier && (
              <div style={{ textAlign: 'right' }}>
                <span style={S.badge(tierColor)}>{currentTier} Risk</span>
                <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '6px' }}>Current tier</div>
              </div>
            )}
          </div>

          {/* Tier Amounts */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '16px', borderTop: `1px solid ${T.border}` }}>
            {[
              { tier: 'Medium',  amount: cfg.payout_tiers?.Medium  || 100, color: T.warning },
              { tier: 'High',    amount: cfg.payout_tiers?.High    || 200, color: T.danger  },
              { tier: 'Extreme', amount: cfg.payout_tiers?.Extreme || 300, color: T.rose    },
            ].map(t => (
              <div key={t.tier} style={{ flex: 1, padding: '10px', background: currentTier === t.tier ? `${t.color}12` : T.surface, borderRadius: '8px', border: `1px solid ${currentTier === t.tier ? t.color + '30' : T.border}`, textAlign: 'center' }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: t.color }}>₹{t.amount}</div>
                <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>{t.tier}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Usage Caps */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Usage Limits</div>
          <UsageBar used={monthPayouts} max={maxMonthPayouts} label="Monthly payouts" color={T.brand} />
          <UsageBar used={weekPayouts}  max={maxWeekPayouts}  label="Weekly payouts"  color={T.violet} />
          {Number(cooldownDays) > 0 && (
            <div style={{ padding: '10px 12px', background: `${T.warning}10`, border: `1px solid ${T.warning}20`, borderRadius: '8px', fontSize: '12px', color: T.warning }}>
              ⏱ Cooldown active — {cooldownDays} days remaining
              {nextEligible && ` · Next eligible: ${new Date(nextEligible).toLocaleDateString()}`}
            </div>
          )}
        </div>

        {/* Eligibility Checklist */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Eligibility Conditions</div>
          {checks.map((c, i) => (
            <CheckRow key={i} label={c.label} ok={c.ok} detail={c.detail} />
          ))}
          <div style={{ paddingTop: '12px', borderTop: 'none' }} />
        </div>

        {/* Payout Rules */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Active Rules</div>
          {[
            { label: 'Max payouts / month',  value: `${cfg.max_payouts_per_month} payouts`  },
            { label: 'Max payouts / week',   value: `${cfg.max_weekly_payouts} payout`       },
            { label: 'Cooldown period',      value: `${cfg.cooldown_days} days`              },
            { label: 'Min shift duration',   value: `${cfg.min_shift_hours} hours`           },
            { label: 'GPS radius',           value: `${cfg.gps_radius_km} km`               },
            { label: 'Trigger threshold',    value: cfg.trigger_only_high_risk ? 'High & Extreme only' : 'Medium, High & Extreme' },
            { label: 'Monthly fund limit',   value: `₹${cfg.monthly_fund_limit?.toLocaleString()}` },
          ].map((r, i) => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < 6 ? `1px solid ${T.border}` : 'none' }}>
              <span style={{ fontSize: '12px', color: T.textMuted }}>{r.label}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: T.text }}>{r.value}</span>
            </div>
          ))}
        </div>

        {/* Payout History with Reasons */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Payout History</div>
          {history.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No payout history yet</div>
          ) : history.map((c, i) => (
            <div key={c._id} style={{ padding: '12px 0', borderBottom: i < history.length - 1 ? `1px solid ${T.border}` : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    {c.claim_status === 'approved'
                      ? <span style={{ fontSize: '13px', fontWeight: '600', color: T.success }}>+₹{c.compensation_amount}</span>
                      : <span style={{ fontSize: '13px', fontWeight: '600', color: T.danger }}>Blocked</span>
                    }
                    <span style={S.badge(c.claim_status === 'approved' ? T.success : c.claim_status === 'blocked' ? T.danger : T.textMuted)}>
                      {c.payout_tier || '—'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '2px' }}>
                    {c.claim_status === 'blocked' ? `⛔ ${c.block_reason}` : c.trigger_reason}
                  </div>
                  {c.risk_details && (
                    <div style={{ fontSize: '11px', color: T.textMuted }}>
                      Rain {c.risk_details.rainfall?.toFixed(0)}mm · AQI {c.risk_details.aqi} · Traffic {c.risk_details.traffic_level}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '11px', color: T.textMuted, flexShrink: 0, paddingLeft: '12px' }}>
                  {new Date(c.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
