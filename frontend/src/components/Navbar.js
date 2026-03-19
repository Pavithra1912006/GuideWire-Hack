import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { T } from '../utils/styles';

const workerLinks = [
  { to: '/dashboard',    label: 'Overview'    },
  { to: '/shift',        label: 'Shift'       },
  { to: '/insurance',    label: 'Insurance'   },
  { to: '/risk-map',     label: 'Risk Map'    },
  { to: '/ai-earnings',  label: 'AI Insights' },
  { to: '/alerts',       label: 'Alerts'      },
  { to: '/leaderboard',  label: 'Leaderboard' },
  { to: '/claims',       label: 'Claims'      },
  { to: '/payout-status',label: 'Payouts'     },
  { to: '/wallet',       label: 'Wallet'      },
];

const adminLinks = [
  { to: '/admin',          label: 'Overview'    },
  { to: '/admin/fraud',    label: 'Fraud'       },
  { to: '/admin/payouts',  label: 'Payouts'     },
];

export default function Navbar() {
  const { worker, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const links = worker?.is_admin ? adminLinks : workerLinks;

  return (
    <nav style={{
      background: T.surface,
      borderBottom: `1px solid ${T.border}`,
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      height: '52px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Link to={worker?.is_admin ? '/admin' : '/dashboard'} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', marginRight: '24px', flexShrink: 0 }}>
        <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: T.brand, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '800', color: '#fff' }}>G</div>
        <span style={{ fontSize: '14px', fontWeight: '700', color: T.text, letterSpacing: '-0.3px' }}>GigInsure</span>
        {worker?.is_admin && (
          <span style={{ fontSize: '10px', fontWeight: '700', color: T.violet, background: `${T.violet}15`, border: `1px solid ${T.violet}30`, padding: '1px 6px', borderRadius: '4px', letterSpacing: '0.5px' }}>ADMIN</span>
        )}
      </Link>

      {/* Divider */}
      <div style={{ width: '1px', height: '20px', background: T.border, marginRight: '20px', flexShrink: 0 }} />

      {/* Nav Links */}
      <div style={{ display: 'flex', gap: '1px', alignItems: 'center', flex: 1, overflowX: 'auto' }}>
        {links.map(l => {
          const active = location.pathname === l.to;
          return (
            <Link key={l.to} to={l.to} style={{
              padding: '5px 11px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '12.5px',
              fontWeight: active ? '600' : '400',
              color: active ? T.text : T.textMuted,
              background: active ? T.overlay : 'transparent',
              whiteSpace: 'nowrap',
              transition: 'all 0.1s',
              letterSpacing: '-0.1px',
            }}>
              {l.label}
            </Link>
          );
        })}
      </div>

      {/* Right Side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {!worker?.is_admin && (
          <div style={{ padding: '4px 10px', borderRadius: '6px', background: T.overlay, border: `1px solid ${T.border}`, fontSize: '12px', color: T.textSub, fontWeight: '500' }}>
            ₹{worker?.wallet_balance || 0}
          </div>
        )}
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: worker?.is_admin ? `${T.violet}20` : `${T.brand}20`, border: `1.5px solid ${worker?.is_admin ? T.violet : T.brand}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: worker?.is_admin ? T.violet : T.brand }}>
          {worker?.name?.[0]?.toUpperCase()}
        </div>
        <div style={{ fontSize: '12px', color: T.textMuted, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {worker?.name?.split(' ')[0]}
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} style={{ padding: '4px 10px', borderRadius: '6px', border: `1px solid ${T.border}`, background: 'transparent', color: T.textMuted, cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
