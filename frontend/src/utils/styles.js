/* ── GigInsure Professional Design System ── */

export const T = {
  /* Backgrounds */
  bg:        '#09090b',
  surface:   '#0f0f12',
  card:      '#18181b',
  cardHover: '#1f1f23',
  overlay:   '#27272a',

  /* Borders */
  border:    '#27272a',
  borderHi:  '#3f3f46',

  /* Brand */
  brand:     '#6366f1',
  brandHov:  '#4f46e5',
  brandGlow: 'rgba(99,102,241,0.15)',

  /* Semantic */
  success:   '#22c55e',
  warning:   '#f59e0b',
  danger:    '#ef4444',
  info:      '#3b82f6',

  /* Text */
  text:      '#fafafa',
  textSub:   '#a1a1aa',
  textMuted: '#52525b',

  /* Accents */
  indigo:    '#6366f1',
  violet:    '#8b5cf6',
  emerald:   '#10b981',
  amber:     '#f59e0b',
  rose:      '#f43f5e',
  sky:       '#0ea5e9',
  teal:      '#14b8a6',
};

export const S = {
  page: {
    minHeight: '100vh',
    background: T.bg,
    color: T.text,
    padding: '32px 28px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  card: {
    background: T.card,
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px',
    border: `1px solid ${T.border}`,
  },

  glassCard: {
    background: 'rgba(24,24,27,0.8)',
    backdropFilter: 'blur(16px)',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px',
    border: `1px solid ${T.border}`,
  },

  accentCard: (color = T.brand) => ({
    background: T.card,
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '16px',
    border: `1px solid ${T.border}`,
    boxShadow: `0 0 0 1px ${color}15 inset`,
  }),

  statCard: (color = T.brand) => ({
    background: T.card,
    borderRadius: '12px',
    padding: '20px',
    border: `1px solid ${T.border}`,
    position: 'relative',
    overflow: 'hidden',
  }),

  statAccent: (color = T.brand) => ({
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '2px',
    background: `linear-gradient(90deg, ${color}, ${color}00)`,
  }),

  pageHeader: {
    marginBottom: '28px',
  },

  pageTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: T.text,
    letterSpacing: '-0.4px',
    marginBottom: '4px',
  },

  pageSubtitle: {
    fontSize: '13px',
    color: T.textMuted,
    fontWeight: '400',
  },

  sectionTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: T.textSub,
    marginBottom: '14px',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  btn: (variant = 'primary') => {
    const v = {
      primary:  { bg: T.brand,   color: '#fff',    border: 'none',                      shadow: `0 0 0 1px ${T.brand}` },
      success:  { bg: T.emerald, color: '#fff',    border: 'none',                      shadow: 'none' },
      danger:   { bg: T.danger,  color: '#fff',    border: 'none',                      shadow: 'none' },
      ghost:    { bg: 'transparent', color: T.textSub, border: `1px solid ${T.border}`, shadow: 'none' },
      outline:  { bg: 'transparent', color: T.brand,   border: `1px solid ${T.brand}40`, shadow: 'none' },
      subtle:   { bg: T.overlay, color: T.text,    border: `1px solid ${T.border}`,     shadow: 'none' },
    }[variant] || {};
    return {
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '13px',
      background: v.bg,
      color: v.color,
      border: v.border || 'none',
      boxShadow: v.shadow,
      transition: 'all 0.15s',
      letterSpacing: '0.1px',
      fontFamily: 'inherit',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    };
  },

  input: {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: `1px solid ${T.border}`,
    background: T.surface,
    color: T.text,
    fontSize: '13px',
    marginBottom: '12px',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  },

  select: {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: `1px solid ${T.border}`,
    background: T.surface,
    color: T.text,
    fontSize: '13px',
    marginBottom: '12px',
    outline: 'none',
    fontFamily: 'inherit',
    cursor: 'pointer',
  },

  label: {
    display: 'block',
    fontSize: '12px',
    color: T.textSub,
    marginBottom: '5px',
    fontWeight: '500',
  },

  badge: (color = T.brand) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '600',
    background: `${color}15`,
    color: color,
    border: `1px solid ${color}25`,
    letterSpacing: '0.2px',
  }),

  dot: (color = T.success) => ({
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: color,
    display: 'inline-block',
    boxShadow: `0 0 6px ${color}`,
  }),

  alert: (type = 'info') => {
    const map = {
      success: T.success,
      error:   T.danger,
      warning: T.warning,
      info:    T.info,
    };
    const c = map[type] || T.info;
    return {
      padding: '10px 14px',
      borderRadius: '8px',
      marginBottom: '12px',
      fontSize: '13px',
      background: `${c}10`,
      color: c,
      border: `1px solid ${c}20`,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    };
  },

  grid: (cols = 2, gap = '14px') => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap,
  }),

  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: `1px solid ${T.border}`,
  },

  divider: {
    height: '1px',
    background: T.border,
    margin: '16px 0',
  },

  kbd: {
    padding: '2px 6px',
    borderRadius: '4px',
    background: T.overlay,
    border: `1px solid ${T.border}`,
    fontSize: '11px',
    color: T.textSub,
    fontFamily: 'monospace',
  },

  pill: (active = false, color = T.brand) => ({
    padding: '5px 14px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    border: active ? `1px solid ${color}30` : '1px solid transparent',
    background: active ? `${color}12` : 'transparent',
    color: active ? color : T.textMuted,
    transition: 'all 0.15s',
    fontFamily: 'inherit',
  }),
};

export const riskColor = r => ({ High: T.danger, Medium: T.warning, Low: T.success }[r] || T.textMuted);
export const riskIcon  = r => ({ High: '●', Medium: '●', Low: '●' }[r] || '○');
