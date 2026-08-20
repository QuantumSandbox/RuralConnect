import { useVehicles } from '../hooks'
import { Truck as TruckIcon, Star, CheckCircle2, XCircle, Weight, DollarSign, Gauge } from 'lucide-react'

const typeTone = {
  truck: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
  tempo: 'bg-[#F0FDF9] text-[#0F766E] border-[#CCFBF1]',
  rickshaw: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
  two_wheeler: 'bg-[#EEF2FF] text-[#6366F1] border-[#E0E7FF]',
  van: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
}

function VehicleCard({ vehicle }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${typeTone[vehicle.vehicle_type] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
            <TruckIcon size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold leading-tight text-[#0F172A] truncate">{vehicle.name}</h3>
            <p className="text-xs font-medium tracking-wide text-[#64748B] truncate">{vehicle.plate_number}</p>
          </div>
        </div>
        {vehicle.is_available ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[11px] font-bold shrink-0">
            <CheckCircle2 size={12} /> Available
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[11px] font-bold shrink-0">
            <XCircle size={12} /> Busy
          </span>
        )}
      </div>

      <div className="text-[13px] leading-relaxed">
        <span className="font-semibold text-[#0F172A]">{vehicle.driver_name}</span>
        <span className="text-[#94A3B8]"> · </span>
        <span className="text-[#64748B]">{vehicle.driver_phone}</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5 text-xs font-medium text-[#334155]">
          <Weight size={14} className="text-[#94A3B8] shrink-0" /> {vehicle.capacity_kg}kg · {vehicle.capacity_m3}m³
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5 text-xs font-medium text-[#334155]">
          <DollarSign size={14} className="text-[#94A3B8] shrink-0" /> ₹{vehicle.cost_per_km}/km
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5 text-xs font-medium text-[#334155]">
          <Gauge size={14} className="text-[#94A3B8] shrink-0" /> Road {Math.round(vehicle.road_condition_score * 100)}%
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2.5 text-xs font-semibold text-[#92400E]">
          <Star size={14} className="text-amber-500 fill-amber-500 shrink-0" /> {vehicle.rating}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
        <span className="text-xs text-[#64748B]">{vehicle.today_deliveries} deliveries today</span>
        <span className="px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] text-[11px] font-semibold capitalize">{vehicle.vehicle_type.replace('_', ' ')}</span>
      </div>
    </div>
  )
}

export default function Vehicles() {
  const { data: vehicles, loading } = useVehicles()
  const available = vehicles?.filter(v => v.is_available).length ?? 0
  const busy = (vehicles?.length ?? 0) - available

  return (
    <div className="space-y-6 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Vehicles</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Fleet capacity, cost and availability across the network</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#334155] shadow-sm">
          Total <strong className="text-[#0F172A]">{vehicles?.length ?? 0}</strong>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2 text-xs font-semibold text-[#065F46]">
          Available <strong>{available}</strong>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-4 py-2 text-xs font-semibold text-[#991B1B]">
          Busy <strong>{busy}</strong>
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-[220px] rounded-2xl skeleton border border-[#E2E8F0]" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles?.map(v => <VehicleCard key={v.id} vehicle={v} />)}
        </div>
      )}
    </div>
  )
}
