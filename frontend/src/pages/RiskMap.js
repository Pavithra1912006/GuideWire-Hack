import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import api from '../services/api';
import { S, T, riskColor } from '../utils/styles';

export default function RiskMap() {
  const [zones, setZones]     = useState([]);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady]     = useState(false);
  const [center, setCenter]   = useState([19.076, 72.8777]);

  useEffect(() => {
    api.get('/disruptions/zones').then(r => {
      setZones(r.data);
      if (r.data[0]?.location) setCenter([r.data[0].location.lat, r.data[0].location.lng]);
    }).finally(() => setReady(true));
  }, []);

  const fetchCurrent = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/disruptions/current');
      setCurrent(data); setZones(prev => [data, ...prev.slice(0, 49)]);
      if (data.location) setCenter([data.location.lat, data.location.lng]);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h1 style={S.pageTitle}>Risk Map</h1>
            <p style={S.pageSubtitle}>Live disruption zones across Indian cities</p>
          </div>
          <button style={S.btn('primary')} onClick={fetchCurrent} disabled={loading}>
            {loading ? 'Fetching...' : '↻ Refresh'}
          </button>
        </div>

        {/* Legend */}
        <div style={{ ...S.card, padding: '12px 18px', display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '14px' }}>
          {['High', 'Medium', 'Low'].map(r => (
            <div key={r} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: riskColor(r) }} />
              <span style={{ fontSize: '12px', color: T.textSub }}>{r}</span>
            </div>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: T.textMuted }}>{zones.length} events</span>
        </div>

        {/* Map */}
        <div style={{ borderRadius: '12px', overflow: 'hidden', height: '420px', border: `1px solid ${T.border}`, marginBottom: '16px' }}>
          {ready && (
            <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
              {zones.map((z, i) => z.location?.lat && (
                <CircleMarker key={i} center={[z.location.lat, z.location.lng]}
                  radius={z.disruption_risk === 'High' ? 20 : z.disruption_risk === 'Medium' ? 13 : 8}
                  fillColor={riskColor(z.disruption_risk)} color={riskColor(z.disruption_risk)} fillOpacity={0.25} weight={1.5}>
                  <Popup>
                    <div style={{ fontSize: '12px' }}>
                      <strong>{z.city}</strong> — {z.disruption_risk}<br />
                      Rain {z.rainfall?.toFixed(1)}mm · AQI {z.aqi} · {z.traffic_level}<br />
                      {new Date(z.timestamp).toLocaleTimeString()}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          )}
        </div>

        {/* Current Reading */}
        {current && (
          <div style={{ ...S.card, marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={S.sectionTitle}>Latest — {current.city}</span>
              <span style={S.badge(riskColor(current.disruption_risk))}>{current.disruption_risk}</span>
            </div>
            <div style={S.grid(4, '10px')}>
              {[
                { label: 'Risk',     value: current.disruption_risk,              color: riskColor(current.disruption_risk) },
                { label: 'Rainfall', value: `${current.rainfall?.toFixed(1)} mm`, color: T.sky    },
                { label: 'AQI',      value: current.aqi,                          color: T.violet },
                { label: 'Traffic',  value: current.traffic_level?.toUpperCase(), color: T.amber  },
              ].map(s => (
                <div key={s.label} style={{ padding: '12px', background: T.surface, borderRadius: '8px', border: `1px solid ${T.border}`, textAlign: 'center' }}>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: s.color, marginBottom: '3px' }}>{s.value}</div>
                  <div style={{ fontSize: '11px', color: T.textMuted }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Events */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Recent Events</div>
          {zones.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '13px', color: T.textMuted }}>No events — click Refresh to fetch live data</div>
          ) : zones.slice(0, 10).map((z, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 9 ? `1px solid ${T.border}` : 'none' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: T.text }}>{z.city}</span>
                  <span style={S.badge(riskColor(z.disruption_risk))}>{z.disruption_risk}</span>
                </div>
                <div style={{ fontSize: '11px', color: T.textMuted }}>
                  Rain {z.rainfall?.toFixed(0)}mm · AQI {z.aqi} · {z.traffic_level} · {new Date(z.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
