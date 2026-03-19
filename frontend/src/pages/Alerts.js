import { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { S, T } from '../utils/styles';

export default function Alerts() {
  const [alerts, setAlerts]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [sos, setSos]           = useState(false);
  const [sosMsg, setSosMsg]     = useState('');
  const [sosLocation, setSosLocation] = useState(null);
  const [sosTriggered, setSosTriggered] = useState(false);
  const intervalRef = useRef(null);

  const fetchAlerts = () => api.get('/alerts').then(r => setAlerts(r.data)).finally(() => setLoading(false));

  useEffect(() => {
    fetchAlerts();
    intervalRef.current = setInterval(fetchAlerts, 20000);
    navigator.geolocation?.getCurrentPosition(p => setSosLocation({ lat: p.coords.latitude, lng: p.coords.longitude }));
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleSOS = async () => {
    setSos(true);
    try {
      await api.post('/analytics/sos', { lat: sosLocation?.lat || 19.076, lng: sosLocation?.lng || 72.877, message: sosMsg || 'Emergency SOS triggered' });
      setSosTriggered(true);
      setTimeout(() => setSosTriggered(false), 5000);
    } catch (err) { console.error(err); }
    finally { setSos(false); }
  };

  const alertStyle = (type) => {
    const map = { danger: T.red, warning: T.yellow, success: T.teal, info: T.blue };
    const c = map[type] || T.blue;
    return { background: `${c}10`, border: `1px solid ${c}25`, borderRadius: '12px', padding: '16px', marginBottom: '10px', display: 'flex', gap: '14px', alignItems: 'flex-start' };
  };

  if (loading) return <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: T.orange }}>Loading alerts...</span></div>;

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h1 style={S.pageTitle}>🚨 Alerts & Safety</h1>
        <p style={{ color: T.textMuted, fontSize: '14px', marginBottom: '24px' }}>Real-time risk alerts and emergency tools</p>

        {/* SOS Button */}
        <div style={{ background: T.card, borderRadius: '16px', padding: '24px', border: `2px solid ${T.red}30`, marginBottom: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '14px', fontWeight: '700', color: T.red, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>🆘 Emergency SOS</div>
          <p style={{ color: T.textMuted, fontSize: '13px', marginBottom: '16px' }}>Sends your GPS location and details to admin and emergency contacts instantly</p>
          {sosLocation && <div style={{ fontSize: '12px', color: T.textMuted, marginBottom: '12px' }}>📍 {sosLocation.lat?.toFixed(4)}, {sosLocation.lng?.toFixed(4)}</div>}
          <input style={{ ...S.input, maxWidth: '360px', textAlign: 'center', marginBottom: '12px' }} placeholder="Optional: describe emergency..." value={sosMsg} onChange={e => setSosMsg(e.target.value)} />
          <br />
          {sosTriggered ? (
            <div style={{ ...S.alert('success'), justifyContent: 'center' }}>✅ SOS sent! Help is on the way.</div>
          ) : (
            <button onClick={handleSOS} disabled={sos} style={{ ...S.btn('danger'), padding: '14px 48px', fontSize: '16px', fontWeight: '900', letterSpacing: '1px', boxShadow: `0 4px 20px ${T.red}40` }}>
              {sos ? '⏳ Sending...' : '🆘 SEND SOS'}
            </button>
          )}
        </div>

        {/* Live Alerts */}
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={S.title}>🔔 Live Alerts</div>
            <button style={{ ...S.btn('ghost'), padding: '6px 12px', fontSize: '12px' }} onClick={fetchAlerts}>🔄 Refresh</button>
          </div>

          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px', color: T.textMuted }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>✅</div>
              <div style={{ fontWeight: '700', color: T.textSub, marginBottom: '4px' }}>All Clear</div>
              <div style={{ fontSize: '13px' }}>No active alerts in your area. Stay safe!</div>
            </div>
          ) : alerts.map(a => (
            <div key={a.id} style={alertStyle(a.type)}>
              <div style={{ fontSize: '24px', flexShrink: 0 }}>{a.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: T.text, marginBottom: '3px' }}>{a.title}</div>
                <div style={{ fontSize: '13px', color: T.textSub }}>{a.message}</div>
                <div style={{ fontSize: '11px', color: T.textMuted, marginTop: '4px' }}>{new Date(a.time).toLocaleTimeString()}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Safety Tips */}
        <div style={S.card}>
          <div style={S.title}>💡 Safety Tips</div>
          {[
            { icon: '🌧️', tip: 'During heavy rain, reduce speed and increase following distance' },
            { icon: '💨', tip: 'When AQI > 300, wear a mask and limit outdoor exposure' },
            { icon: '🚗', tip: 'In high traffic, use side roads and avoid peak hours' },
            { icon: '⚡', tip: 'Keep your phone charged — GPS tracking needs battery' },
            { icon: '🛡️', tip: 'Always keep insurance active before starting shift' },
          ].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '10px 0', borderBottom: `1px solid ${T.border}` }}>
              <span style={{ fontSize: '18px' }}>{t.icon}</span>
              <span style={{ fontSize: '13px', color: T.textSub, lineHeight: 1.5 }}>{t.tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
