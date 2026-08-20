import { usePickupPoints } from '../hooks'
import { MapPin, Users, Phone } from 'lucide-react'

function PickupCard({ point }) {
  const pct = Math.round((point.current_load / point.capacity) * 100)
  const bar = pct > 80 ? 'bg-[#DC2626]' : pct > 50 ? 'bg-[#D97706]' : 'bg-[#059669]'

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] flex items-center justify-center shrink-0">
            <MapPin size={18} className="text-[#0F766E]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold leading-tight text-[#0F172A] truncate">{point.name}</h3>
            <p className="text-xs leading-relaxed text-[#64748B] truncate">{point.address}</p>
          </div>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${point.is_active ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'}`}>
          {point.is_active ? 'Active' : 'Inactive'}
        </span>
      </div>

      <div className="flex items-center gap-2 text-[13px] text-[#334155] rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-2.5">
        <Users size={14} className="text-[#94A3B8] shrink-0" />
        <span className="truncate">Operator <strong className="font-semibold text-[#0F172A]">{point.operator_name}</strong></span>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Capacity</span>
          <span className="text-xs font-semibold text-[#334155]">{point.current_load} / {point.capacity}</span>
        </div>
        <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden p-1">
          <div className={`h-full rounded-full transition-all duration-700 ${bar}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="text-[11px] text-[#64748B] mt-1.5">{pct}% utilized</p>
      </div>

      <div className="flex items-center gap-2 text-xs font-medium text-[#475569] pt-1">
        <Phone size={12} className="text-[#94A3B8]" /> {point.operator_phone}
      </div>
    </div>
  )
}

export default function PickupPoints() {
  const { data: points, loading } = usePickupPoints()

  return (
    <div className="space-y-6 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Pickup points</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Community hubs that consolidate last-mile loads</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#334155] shadow-sm">
          Total <strong className="text-[#0F172A]">{points?.length ?? 0}</strong>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2 text-xs font-semibold text-[#065F46]">
          Active <strong>{points?.filter(p => p.is_active).length ?? 0}</strong>
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-[212px] rounded-2xl skeleton border border-[#E2E8F0]" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {points?.map(p => <PickupCard key={p.id} point={p} />)}
        </div>
      )}
    </div>
  )
}
