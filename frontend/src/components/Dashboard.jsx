import { useDashboard } from '../hooks'
import { Truck, Package, Clock, Scale, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const CHART_TINTS = {
  teal: '#0F766E',
  tealSoft: '#CCFBF1',
  amber: '#D97706',
  violet: '#6366F1',
  emerald: '#059669',
  sky: '#0284C7',
}

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">{label}</p>
        <p className="text-[28px] font-bold leading-none tracking-tight text-[#0F172A] mt-2.5">{value}</p>
        {sub && <p className="text-[12px] leading-relaxed text-[#64748B] mt-2">{sub}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${accent}`}>
        <Icon size={20} strokeWidth={2} />
      </div>
    </div>
  )
}

function PendingCard({ req }) {
  const urgencyTone = {
    low: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
    medium: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
    high: 'bg-[#FFF7ED] text-[#EA580C] border-[#FDBA74]',
    critical: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
  }[req.urgency] || 'bg-slate-50 text-slate-600 border-slate-200'

  const icons = { produce: '🥬', medicine: '💊', general: '📦', perishable: '🐟' }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-center text-[18px] shrink-0">
            {icons[req.category] || '📦'}
          </div>
          <div className="min-w-0">
            <h4 className="text-[13.5px] font-semibold leading-tight text-[#0F172A] truncate">{req.item_name}</h4>
            <p className="text-[12px] leading-relaxed text-[#64748B] truncate">{req.requester_name} · {req.weight_kg}kg</p>
          </div>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${urgencyTone}`}>
          {req.urgency}
        </span>
      </div>
      <div className="flex items-center gap-3 text-[12px]">
        <span className="inline-flex items-center gap-1.5 text-[#475569]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" /> Score {req.priority_score}
        </span>
        {req.time_to_spoil_hours && (
          <span className="inline-flex items-center gap-1 text-amber-700">
            <AlertTriangle size={12} /> {req.time_to_spoil_hours}h left
          </span>
        )}
      </div>
      {req.is_small_producer && (
        <span className="self-start px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#6366F1] border border-[#E0E7FF] text-[11px] font-semibold">Small producer</span>
      )}
    </div>
  )
}

const fairnessData = [
  { name: 'Koraput', score: 58 },
  { name: 'Laxmipur', score: 38 },
  { name: 'Semiliguda', score: 93 },
  { name: 'Jeypore', score: 80 },
]

const deliveryData = [
  { name: 'Mon', delivered: 12, spoiled: 1 },
  { name: 'Tue', delivered: 18, spoiled: 2 },
  { name: 'Wed', delivered: 15, spoiled: 0 },
  { name: 'Thu', delivered: 22, spoiled: 3 },
  { name: 'Fri', delivered: 20, spoiled: 1 },
  { name: 'Sat', delivered: 25, spoiled: 0 },
  { name: 'Sun', delivered: 14, spoiled: 2 },
]

const pieData = [
  { name: 'Produce', value: 45 },
  { name: 'Medicine', value: 25 },
  { name: 'General', value: 20 },
  { name: 'Perishable', value: 10 },
]
const PIE_COLORS = ['#0F766E', '#D97706', '#6366F1', '#DC2626']

export default function Dashboard() {
  const { data: dash, loading } = useDashboard()

  if (loading) {
    return (
      <div className="space-y-8 page-enter">
        <div className="h-7 w-48 rounded-lg skeleton" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-[118px] rounded-2xl skeleton border border-[#E2E8F0]" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 page-enter">
      {/* header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Dashboard</h1>
          <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Real-time overview of your last-mile network in Koraput</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-white border border-[#E2E8F0] px-4 py-2 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 dot-pulse" />
          <span className="text-xs font-semibold text-[#0F172A]">Live</span>
          <span className="text-xs text-[#64748B]">updates on</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Truck} label="Active routes" value={dash?.active_routes ?? 0} sub={`${dash?.available_vehicles ?? 0} vehicles available`} accent="bg-[#F0FDF9] border-[#CCFBF1] text-[#0F766E]" />
        <StatCard icon={Package} label="In transit" value={dash?.in_transit ?? 0} sub="Currently delivering" accent="bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]" />
        <StatCard icon={Clock} label="Avg delivery" value={`${dash?.avg_delivery_time ?? 0}h`} sub="Across all routes" accent="bg-[#EFF6FF] border-[#DBEAFE] text-[#2563EB]" />
        <StatCard icon={Scale} label="Fairness score" value={`${dash?.fairness_score ?? 0}%`} sub="Network average" accent="bg-[#EEF2FF] border-[#E0E7FF] text-[#6366F1]" />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Delivery performance</h3>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B]">Last 7 days</span>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deliveryData} barGap={6} barCategoryGap="18%">
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15,23,42,0.08)', fontSize: 12 }}
                />
                <Bar dataKey="delivered" name="Delivered" fill={CHART_TINTS.teal} radius={[8, 8, 0, 0]} />
                <Bar dataKey="spoiled" name="Spoiled" fill="#EF4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#475569]"><span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" /> Delivered</span>
            <span className="inline-flex items-center gap-1.5 text-[#475569]"><span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" /> Spoiled</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col">
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Request categories</h3>
          <p className="text-xs text-[#64748B] mt-1">Share by produce, medicine & more</p>
          <div className="flex-1 min-h-[220px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={62} outerRadius={88} paddingAngle={3} dataKey="value" strokeWidth={0}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i] }} />
                <span className="text-xs font-medium text-[#334155] truncate">{d.name}</span>
                <span className="ml-auto text-xs font-semibold text-[#0F172A]">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Fairness by community</h3>
            <a href="/fairness" className="text-xs font-semibold text-[#0F766E] hover:text-[#115E59]">View log →</a>
          </div>
          <div className="h-[212px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fairnessData} layout="vertical" barSize={14} margin={{ left: 8, right: 16 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }} axisLine={false} tickLine={false} width={84} />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} formatter={(v) => [`${v}%`, 'Score']} />
                <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                  {fairnessData.map((e, i) => (
                    <Cell key={i} fill={e.score < 50 ? '#EF4444' : e.score < 70 ? '#F59E0B' : '#059669'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Pending requests</h3>
            <a href="/requests" className="text-xs font-semibold text-[#0F766E] hover:text-[#115E59]">View all →</a>
          </div>
          <div className="space-y-3 max-h-[248px] overflow-y-auto pr-1">
            <PendingCard req={{ item_name: 'Tomato Batch', category: 'produce', requester_name: 'Rajesh Kumar', weight_kg: 15, urgency: 'high', time_to_spoil_hours: 18, priority_score: 87, is_small_producer: true }} />
            <PendingCard req={{ item_name: 'Fresh Fish', category: 'perishable', requester_name: 'Subhash Meher', weight_kg: 5, urgency: 'critical', time_to_spoil_hours: 8, priority_score: 94, is_small_producer: true }} />
            <PendingCard req={{ item_name: 'Insulin Vials', category: 'medicine', requester_name: 'Dr. Anita Sahu', weight_kg: 0.5, urgency: 'critical', time_to_spoil_hours: 72, priority_score: 82, is_small_producer: false }} />
          </div>
        </div>
      </div>
    </div>
  )
}
