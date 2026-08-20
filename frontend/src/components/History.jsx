import { useState, useMemo } from 'react'
import { useApi } from '../hooks'
import { Search, Clock, MapPin, Truck, Award, Package, Timer, Banknote, CheckCircle2, AlertTriangle } from 'lucide-react'

function useHistory(params = {}) {
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString()
  return useApi(`/history${qs ? '?' + qs : ''}`)
}

const catTone = {
  produce: 'bg-[#F0FDF9] text-[#0F766E] border-[#CCFBF1]',
  medicine: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
  general: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
  perishable: 'bg-[#FFF7ED] text-[#C2410C] border-[#FDBA74]',
}
const catIcon = { produce: '🥬', medicine: '💊', general: '📦', perishable: '🐟' }

function HistoryCard({ h }) {
  const r = h.request
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-center text-xl shrink-0">
            {catIcon[r.category] || '📦'}
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold leading-tight text-[#0F172A] truncate">{r.item_name}</h3>
            <p className="text-xs leading-relaxed text-[#64748B] truncate">{r.requester_name} · {r.weight_kg}kg · {r.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${h.on_time ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]' : 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'}`}>
            {h.on_time ? 'On time' : 'Delayed'}
          </span>
          <span className={`hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border capitalize ${catTone[r.category] || 'bg-slate-50'}`}>{r.category}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-2.5 text-[12.5px] text-[#334155]">
          <MapPin size={14} className="text-[#0F766E] shrink-0" /> <span className="truncate">{r.pickup_location}</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-2.5 text-[12.5px] text-[#334155]">
          <MapPin size={14} className="text-[#DC2626] shrink-0" /> <span className="truncate">{r.drop_location}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#334155]">
          <Truck size={12} className="text-[#64748B]" /> {h.vehicle_name || '—'} · {h.vehicle_plate || ''}
        </span>
        {h.cpp_name && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] px-3 py-1.5 text-xs font-semibold text-[#6366F1]">
            Via {h.cpp_name}
          </span>
        )}
        {r.is_small_producer && (
          <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-[#6366F1] text-xs font-semibold">Small producer</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 pt-1">
        <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-3 text-center">
          <p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Distance</p>
          <p className="text-[14px] font-bold text-[#0F172A] mt-1">{h.distance_km} km</p>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-3 text-center">
          <p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Duration</p>
          <p className="text-[14px] font-bold text-[#0F172A] mt-1">{h.delivered_in_hours}h</p>
        </div>
        <div className="rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] px-3 py-3 text-center">
          <p className="text-[11px] font-semibold tracking-wide uppercase text-[#0F766E]">Cost</p>
          <p className="text-[14px] font-bold text-[#0F766E] mt-1">₹{h.cost_rs}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F1F5F9] text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#64748B]">
          <Clock size={12} /> Delivered {new Date(h.delivered_at).toLocaleString()}
        </span>
        {r.time_to_spoil_hours ? (
          <span className={`inline-flex items-center gap-1 font-medium ${h.on_time ? 'text-emerald-700' : 'text-red-600'}`}>
            {h.on_time ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />} {h.on_time ? 'Fresh on arrival' : 'Spoilage risk'}
          </span>
        ) : (
          <span className="text-[#94A3B8]">Non-perishable</span>
        )}
      </div>
    </div>
  )
}

export default function History() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const { data, loading } = useHistory({ category: cat, search: q })

  const list = data || []
  const stats = useMemo(() => {
    if (!list.length) return { total: 0, distance: 0, avgHrs: 0, onTime: 0, cost: 0 }
    const distance = list.reduce((a, h) => a + (h.distance_km || 0), 0)
    const hrs = list.reduce((a, h) => a + (h.delivered_in_hours || 0), 0)
    const onTime = list.filter(h => h.on_time).length
    const cost = list.reduce((a, h) => a + (h.cost_rs || 0), 0)
    return {
      total: list.length,
      distance: Math.round(distance * 10) / 10,
      avgHrs: (hrs / list.length).toFixed(1),
      onTime: Math.round((onTime / list.length) * 100),
      cost,
    }
  }, [list])

  return (
    <div className="space-y-6 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Delivery history</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Immutable archive of every completed delivery — distance, cost and freshness</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-emerald-700"><Package size={18} /></div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">Delivered</p>
            <p className="text-[20px] font-bold leading-none text-[#0F172A] mt-1.5">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center text-[#2563EB]"><MapPin size={18} /></div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">Distance</p>
            <p className="text-[20px] font-bold leading-none text-[#0F172A] mt-1.5">{stats.distance} km</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#D97706]"><Timer size={18} /></div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">Avg duration</p>
            <p className="text-[20px] font-bold leading-none text-[#0F172A] mt-1.5">{stats.avgHrs}h</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] flex items-center justify-center text-[#0F766E]"><Award size={18} /></div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">On-time</p>
            <p className="text-[20px] font-bold leading-none text-[#0F172A] mt-1.5">{stats.onTime}%</p>
          </div>
        </div>
      </div>

      {/* filters */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search item, requester or vehicle..." className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[13.5px] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]" />
        </div>
        <select value={cat} onChange={e => setCat(e.target.value)} className="px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-[13px] font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20">
          <option value="">All categories</option>
          <option value="produce">Produce</option>
          <option value="medicine">Medicine</option>
          <option value="general">General</option>
          <option value="perishable">Perishable</option>
        </select>
        <span className="ml-auto text-xs font-medium text-[#64748B]">{list.length} records</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-[260px] rounded-2xl skeleton border border-[#E2E8F0]" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#E2E8F0] p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9] grid place-items-center mx-auto"><Package size={20} className="text-[#94A3B8]" /></div>
          <p className="text-[13.5px] font-medium text-[#334155] mt-4">No delivered records yet</p>
          <p className="text-xs leading-relaxed text-[#64748B] mt-1">Mark a request as delivered to see it here. History is searchable and filterable by category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {list.map(h => <HistoryCard key={h.id} h={h} />)}
        </div>
      )}
    </div>
  )
}
