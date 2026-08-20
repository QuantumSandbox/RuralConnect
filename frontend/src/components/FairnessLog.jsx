import { useFairness, useAllocations } from '../hooks'
import { Scale, CheckCircle2, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function FairnessCard({ entry }) {
  const pct = Math.round(entry.fairness_score)
  const scoreTone = pct < 50 ? 'text-[#DC2626]' : pct < 70 ? 'text-[#D97706]' : 'text-[#059669]'
  const barTone = pct < 50 ? 'bg-[#DC2626]' : pct < 70 ? 'bg-[#D97706]' : 'bg-[#059669]'

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold leading-tight text-[#0F172A] truncate">{entry.community_name}</h3>
          <p className="text-xs leading-relaxed text-[#64748B] truncate">{entry.requester_name}</p>
        </div>
        <span className={`text-[22px] font-bold leading-none tracking-tight ${scoreTone}`}>{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden p-1">
        <div className={`h-full rounded-full ${barTone}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-2 py-3 text-center">
          <p className="text-[16px] font-bold leading-none text-[#0F172A]">{entry.total_requests}</p>
          <p className="text-[11px] font-medium text-[#64748B] mt-1">Total</p>
        </div>
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-3 text-center">
          <p className="text-[16px] font-bold leading-none text-[#059669]">{entry.fulfilled_requests}</p>
          <p className="text-[11px] font-medium text-[#64748B] mt-1">Fulfilled</p>
        </div>
        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-2 py-3 text-center">
          <p className="text-[16px] font-bold leading-none text-[#DC2626]">{entry.skipped_count}</p>
          <p className="text-[11px] font-medium text-[#64748B] mt-1">Skipped</p>
        </div>
      </div>
    </div>
  )
}

function AllocationLog({ allocation }) {
  const breakdown = allocation.scoring_breakdown || {}
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] flex items-center justify-center shrink-0">
            <CheckCircle2 size={16} className="text-[#0F766E]" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-tight text-[#0F172A]">Allocation #{String(allocation.id).slice(0, 6)}</p>
            <p className="text-[11px] leading-relaxed text-[#94A3B8]">{new Date(allocation.created_at).toLocaleString()}</p>
          </div>
        </div>
        <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#0F766E] text-white text-xs font-bold">{allocation.total_score}</span>
      </div>
      <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] p-4">
        <p className="text-[11px] font-semibold tracking-wide uppercase text-[#64748B]">Scoring breakdown</p>
        <div className="mt-3 space-y-2">
          {Object.entries(breakdown).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 text-xs">
              <span className="text-[#64748B] capitalize">{k.replace('_', ' ')}</span>
              <span className="font-mono font-semibold text-[#0F172A]">+{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] px-3.5 py-3">
        <ArrowRight size={14} className="text-[#0F766E] mt-0.5 shrink-0" />
        <p className="text-[12.5px] leading-relaxed text-[#334155]">{allocation.reason}</p>
      </div>
    </div>
  )
}

export default function FairnessLog() {
  const { data: fairness } = useFairness()
  const { data: allocations } = useAllocations()
  const chartData = (fairness || []).map(f => ({ name: f.community_name, score: Math.round(f.fairness_score) }))

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Fairness log</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Every allocation decision is scored, audited and explainable</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(fairness || []).map(f => <FairnessCard key={f.id} entry={f} />)}
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
        <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Community fairness comparison</h3>
        <p className="text-xs text-[#64748B] mt-1">Higher is fairer · 100% is perfectly equitable</p>
        <div className="h-[260px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="20%">
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} width={32} />
              <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
              <Bar dataKey="score" name="Fairness %" radius={[8, 8, 0, 0]} barSize={36}>
                {chartData.map((e, i) => <Cell key={i} fill={e.score < 50 ? '#DC2626' : e.score < 70 ? '#D97706' : '#059669'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A]">Allocation decision history</h2>
        {(allocations || []).length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-[#E2E8F0] p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9] grid place-items-center mx-auto">
              <Scale size={20} className="text-[#94A3B8]" />
            </div>
            <p className="text-[13.5px] font-medium text-[#334155] mt-4">No allocations yet</p>
            <p className="text-xs leading-relaxed text-[#64748B] mt-1">Assign vehicles to requests to generate the audit trail.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(allocations || []).map(a => <AllocationLog key={a.id} allocation={a} />)}
          </div>
        )}
      </div>
    </div>
  )
}
