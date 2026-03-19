import { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { S, T } from '../utils/styles';

export default function Shift() {
  const [shift, setShift]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [msg, setMsg]           = useState('');
  const [error, setError]       = useState('');
  const [location, setLocation] = useState(null);
  const [history, setHistory]   = useState([]);
  const [elapsed, setElapsed]   = useState(0);
  const gpsRef   = useRef(null);
  const timerRef = useRef(null);

  const loadHistory = () => api.get('/shifts/history').then(r => setHistory(r.data));
  useEffect(() => { api.get('/shifts/active').then(r => { setShift(r.data.shift); setLoading(false); }); loadHistory(); }, []);

  useEffect(() => {
    if (shift) {
      gpsRef.current = setInterval(() => {
        navigator.geolocation?.getCurrentPosition(p => {
          setLocation({ lat: p.coords.latitude, lng: p.coords.longitude });
          api.post('/shifts/location', { lat: p.coords.latitude, lng: p.coords.longitude }).catch(() => {});
        });
      }, 30000);
      timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - new Date(shift.start_time)) / 1000)), 1000);
    }
    return () => { clearInterval(gpsRef.current); clearInterval(timerRef.current); };
  }, [shift]);

  const fmt = s => `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const handleStart = async () => {
    setError(''); setMsg('');
    try {
      let lat, lng;
      await new Promise(res => navigator.geolocation?.getCurrentPosition(p => { lat = p.coords.latitude; lng = p.coords.longitude; res(); }, res, { timeout: 5000 }));
      const { data } = await api.post('/shifts/start', { lat, lng });
      setShift(data.shift); setMsg('Shift started successfully.'); loadHistory();
    } catch (err) { setError(err.response?.data?.message || 'Failed to start shift'); }
  };

  const handleStop = async () => {
    setError(''); setMsg('');
    try { await api.post('/shifts/stop'); setShift(null); setElapsed(0); setMsg('Shift ended.'); loadHistory(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to stop shift'); }
  };

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '13px', color: T.textMuted }}>Loading...</span></div>;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}>Shift Management</h1>
          <p style={S.pageSubtitle}>Track your delivery shifts and GPS location</p>
        </div>

        {msg   && <div style={S.alert('success')}><span>✓</span>{msg}</div>}
        {error && <div style={S.alert('error')}><span>⚠</span>{error}</div>}

        {/* Shift Status Card */}
        <div style={{ ...S.card, padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div style={{ ...S.dot(shift ? T.success : T.textMuted) }} />
                <span style={{ fontSize: '12px', fontWeight: '600', color: shift ? T.success : T.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {shift ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ fontSize: '36px', fontWeight: '700', color: T.text, fontFamily: 'monospace', letterSpacing: '1px', marginBottom: '6px' }}>
                {shift ? fmt(elapsed) : '00:00:00'}
              </div>
              {shift && (
                <div style={{ fontSize: '12px', color: T.textMuted }}>
                  Started {new Date(shift.start_time).toLocaleTimeString()} · {shift.gps_locations?.length || 0} GPS points
                  {location && ` · ${location.lat?.toFixed(4)}, ${location.lng?.toFixed(4)}`}
                </div>
              )}
            </div>
            <button onClick={shift ? handleStop : handleStart}
              style={{ ...S.btn(shift ? 'danger' : 'primary'), padding: '10px 20px', fontSize: '13px', fontWeight: '600' }}>
              {shift ? '◼ Stop Shift' : '▶ Start Shift'}
            </button>
          </div>

          {shift && (
            <div style={{ marginTop: '20px', padding: '12px', borderRadius: '8px', background: T.surface, border: `1px solid ${T.border}`, fontSize: '12px', color: T.textMuted }}>
              Insurance payouts trigger automatically when High or Medium disruption is detected in your city while this shift is active.
            </div>
          )}
        </div>

        {/* Shift History */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Shift History</div>
          {history.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No shifts yet</div>
          ) : history.map((s, i) => {
            const dur = s.end_time ? Math.round((new Date(s.end_time) - new Date(s.start_time)) / 60000) : null;
            return (
              <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < history.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>
                    {new Date(s.start_time).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                  </div>
                  <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '2px' }}>
                    {new Date(s.start_time).toLocaleTimeString()} {s.end_time ? `→ ${new Date(s.end_time).toLocaleTimeString()}` : '(ongoing)'}
                    {dur ? ` · ${dur} min` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', color: T.textMuted }}>{s.gps_locations?.length || 0} pts</span>
                  <span style={S.badge(s.status === 'active' ? T.success : T.textMuted)}>{s.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
