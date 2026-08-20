import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useRequests, useVehicles, usePickupPoints } from '../hooks'

const makeIcon = (bg, label) => L.divIcon({
  className: '',
  html: `<div style="background:${bg};width:30px;height:30px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:white;font-size:11px;font-weight:800;box-shadow:0 4px 12px rgba(15,23,42,0.18);border:2.5px solid white;letter-spacing:0.2px">${label}</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
})

const pickupIcon = makeIcon('#0F766E', 'P')
const dropIcon = makeIcon('#DC2626', 'D')
const vehicleIcon = makeIcon('#D97706', 'V')
const hubIcon = makeIcon('#6366F1', 'H')

function FitBounds({ bounds }) {
  const map = useMap()
  const key = useMemo(() => JSON.stringify(bounds), [bounds])
  useEffect(() => {
    if (bounds.length) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 })
  }, [key, map, bounds])
  return null
}

export default function RouteMap() {
  const { data: requests } = useRequests()
  const { data: vehicles } = useVehicles()
  const { data: pickups } = usePickupPoints()

  const assigned = (requests || []).filter(r => r.assigned_vehicle_id)

  const bounds = useMemo(() => {
    const b = []
    ;(requests || []).forEach(r => { b.push([r.pickup_lat, r.pickup_lng]); b.push([r.drop_lat, r.drop_lng]) })
    ;(pickups || []).forEach(p => b.push([p.lat, p.lng]))
    ;(vehicles || []).forEach(v => b.push([v.current_lat, v.current_lng]))
    return b
  }, [requests, pickups, vehicles])

  const center = bounds.length
    ? bounds.reduce((a, c) => [a[0] + c[0] / bounds.length, a[1] + c[1] / bounds.length], [0, 0])
    : [18.82, 82.72]

  return (
    <div className="space-y-6 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Route map</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Live geography of requests, fleet and hubs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden p-2">
            <div className="rounded-xl overflow-hidden" style={{ height: 520 }}>
              <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <FitBounds bounds={bounds} />
                {(requests || []).map(r => (
                  <div key={r.id}>
                    <Marker position={[r.pickup_lat, r.pickup_lng]} icon={pickupIcon}>
                      <Popup><div className="text-[12.5px] leading-relaxed"><strong>Pickup:</strong> {r.pickup_location}<br /><strong>Item:</strong> {r.item_name}<br /><strong>Weight:</strong> {r.weight_kg}kg</div></Popup>
                    </Marker>
                    <Marker position={[r.drop_lat, r.drop_lng]} icon={dropIcon}>
                      <Popup><div className="text-[12.5px] leading-relaxed"><strong>Drop:</strong> {r.drop_location}<br /><strong>For:</strong> {r.requester_name}</div></Popup>
                    </Marker>
                  </div>
                ))}
                {(pickups || []).map(p => (
                  <Marker key={p.id} position={[p.lat, p.lng]} icon={hubIcon}>
                    <Popup><div className="text-[12.5px] leading-relaxed"><strong>{p.name}</strong><br />{p.address}<br />{p.current_load}/{p.capacity} capacity</div></Popup>
                  </Marker>
                ))}
                {(vehicles || []).map(v => (
                  <Marker key={v.id} position={[v.current_lat, v.current_lng]} icon={vehicleIcon}>
                    <Popup><div className="text-[12.5px] leading-relaxed"><strong>{v.name}</strong><br />Driver: {v.driver_name}<br />{v.is_available ? 'Available' : 'Busy'}</div></Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#0F172A]">Legend</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ['#0F766E', 'Pickup'],
                ['#DC2626', 'Drop'],
                ['#D97706', 'Vehicle'],
                ['#6366F1', 'Hub'],
              ].map(([c, l]) => (
                <div key={l} className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5 text-xs font-medium text-[#334155]">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c }} /> {l}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#0F172A]">Active routes</h3>
            <div className="mt-4 space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {assigned.length === 0 ? (
                <p className="text-xs leading-relaxed text-[#64748B] rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-3">No active routes yet. Assign vehicles from the Requests page.</p>
              ) : assigned.map(r => (
                <div key={r.id} className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-3">
                  <p className="text-[13px] font-semibold leading-tight text-[#0F172A]">{r.item_name}</p>
                  <p className="text-xs leading-relaxed text-[#64748B] mt-0.5">{r.pickup_location} → {r.drop_location}</p>
                  <span className="inline-flex mt-2 px-2 py-1 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-semibold text-[#0F766E]">Priority {r.priority_score}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#0F172A]">Network stats</h3>
            <div className="mt-4 space-y-3">
              {[
                ['Total requests', requests?.length ?? 0, 'text-[#0F172A]'],
                ['Assigned', assigned.length, 'text-[#0F766E]'],
                ['Available vehicles', vehicles?.filter(v => v.is_available).length ?? 0, 'text-[#059669]'],
                ['Pickup hubs', pickups?.length ?? 0, 'text-[#6366F1]'],
              ].map(([label, val, cls]) => (
                <div key={label} className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-2.5">
                  <span className="text-xs font-medium text-[#64748B]">{label}</span>
                  <span className={`text-sm font-bold ${cls}`}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
