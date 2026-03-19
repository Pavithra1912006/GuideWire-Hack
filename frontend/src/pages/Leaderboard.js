import { useEffect, useState } from 'react';
import api from '../services/api';
import { S, T } from '../utils/styles';
import { useAuth } from '../context/AuthContext';

const BADGES = [
  { id: 'risk_survivor',   icon: '🥇', label: 'Risk Survivor',    condition: w => w.totalClaims >= 3,   desc: '3+ insurance payouts received' },
  { id: 'consistent',      icon: '🚀', label: 'Consistent Worker', condition: w => w.totalShifts >= 10,  desc: '10+ shifts completed' },
  { id: 'top_earner',      icon: '💰', label: 'Top Earner',        condition: w => w.totalEarned >= 500, desc: '₹500+ in insurance payouts' },
  { id: 'marathon',        icon: '⏱️', label: 'Marathon Rider',    condition: w => w.totalShiftHrs >= 50, desc: '50+ hours on shift' },
  { id: 'eco_hero',        icon: '🌱', label: 'Eco Hero',          condition: w => w.platform === 'cycle' || w.platform === 'foot', desc: 'Zero-emission delivery' },
];

export default function Leaderboard() {
  const [board, setBoard]   = useState([]);
  const [loading, setLoading] = useState(true);
  const { worker: me }      = useAuth();

  useEffect(() => {
    api.get('/analytics/leaderboard').then(r => setBoard(r.data)).finally(() => setLoading(false));
  }, []);

  const myRank = board.findIndex(w => w.id === me?.id) + 1;
  const myData = board.find(w => w.id === me?.id);

  const medalColor = i => i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : T.textMuted;
  const medalIcon  = i => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: T.orange }}>Loading leaderboard...</span></div>;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={S.pageTitle}>🏆 Leaderboard</h1>
        <p style={{ color: T.textMuted, fontSize: '14px', marginBottom: '24px' }}>Top workers ranked by insurance earnings</p>

        {/* My Rank Card */}
        {myData && (
          <div style={{ background: T.card, borderRadius: '14px', padding: '20px', border: `1px solid ${T.orange}30`, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: `${T.orange}20`, border: `2px solid ${T.orange}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '900', color: T.orange }}>{myRank || '?'}</div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '15px' }}>You — {myData.name}</div>
                <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '2px' }}>{myData.platform} · {myData.city}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', textAlign: 'center' }}>
              <div><div style={{ fontSize: '18px', fontWeight: '800', color: T.teal }}>₹{myData.totalEarned}</div><div style={{ fontSize: '11px', color: T.textMuted }}>Earned</div></div>
              <div><div style={{ fontSize: '18px', fontWeight: '800', color: T.orange }}>{myData.totalClaims}</div><div style={{ fontSize: '11px', color: T.textMuted }}>Claims</div></div>
              <div><div style={{ fontSize: '18px', fontWeight: '800', color: T.blue }}>{myData.totalShifts}</div><div style={{ fontSize: '11px', color: T.textMuted }}>Shifts</div></div>
            </div>
          </div>
        )}

        {/* My Badges */}
        {myData && (
          <div style={{ ...S.card, marginBottom: '20px' }}>
            <div style={S.title}>🎖️ Your Badges</div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {BADGES.map(b => {
                const earned = b.condition(myData);
                return (
                  <div key={b.id} style={{ padding: '12px 16px', borderRadius: '10px', background: earned ? `${T.orange}12` : T.surface, border: `1px solid ${earned ? T.orange : T.border}`, textAlign: 'center', minWidth: '100px', opacity: earned ? 1 : 0.4 }}>
                    <div style={{ fontSize: '24px', marginBottom: '4px' }}>{b.icon}</div>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: earned ? T.orange : T.textMuted }}>{b.label}</div>
                    <div style={{ fontSize: '10px', color: T.textMuted, marginTop: '2px' }}>{b.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <div style={S.card}>
          <div style={S.title}>🏅 Top Workers</div>
          {board.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px', color: T.textMuted }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>🏆</div>
              <p>No data yet. Complete shifts to appear here!</p>
            </div>
          ) : board.map((w, i) => (
            <div key={w.id} style={{ ...S.row, background: w.id === me?.id ? `${T.orange}08` : 'transparent', borderRadius: '8px', padding: '12px 8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: `${medalColor(i)}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i < 3 ? '18px' : '13px', fontWeight: '800', color: medalColor(i), flexShrink: 0 }}>
                  {medalIcon(i)}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: w.id === me?.id ? T.orange : T.text }}>
                    {w.name} {w.id === me?.id && <span style={{ fontSize: '11px', color: T.orange }}>(You)</span>}
                  </div>
                  <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '2px' }}>{w.platform} · {w.city}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '15px', fontWeight: '800', color: T.teal }}>₹{w.totalEarned}</div>
                  <div style={{ fontSize: '10px', color: T.textMuted }}>earned</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '15px', fontWeight: '800', color: T.orange }}>{w.totalClaims}</div>
                  <div style={{ fontSize: '10px', color: T.textMuted }}>claims</div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {BADGES.filter(b => b.condition(w)).map(b => (
                    <span key={b.id} title={b.label} style={{ fontSize: '14px' }}>{b.icon}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
