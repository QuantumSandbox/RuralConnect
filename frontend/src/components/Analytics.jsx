import { useStats, useRequests, useVehicles, useFairness } from '../hooks'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts'
import { TrendingUp, Package, Truck, Scale } from 'lucide-react'

const COLORS = ['#0F766E', '#D97706', '#6366F1', '#DC2626', '#059669', '#0284C7']

const weeklyData = [
  { day: 'Mon', delivered: 12, spoiled: 1 },
  { day: 'Tue', delivered: 18, spoiled: 2 },
  { day: 'Wed', delivered: 15, spoiled: 0 },
  { day: 'Thu', delivered: 22, spoiled: 3 },
  { day: 'Fri', delivered: 20, spoiled: 1 },
  { day: 'Sat', delivered: 25, spoiled: 0 },
  { day: 'Sun', delivered: 14, spoiled: 2 },
]
const monthlyTrend = [
  { month: 'Jan', spoilage: 12, fairness: 72 },
  { month: 'Feb', spoilage: 10, fairness: 75 },
  { month: 'Mar', spoilage: 8, fairness: 80 },
  { month: 'Apr', spoilage: 6, fairness: 84 },
  { month: 'May', spoilage: 4, fairness: 88 },
  { month: 'Jun', spoilage: 3, fairness: 92 },
]

function Kpi({ icon: Icon, label, value, tone }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${tone}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-[11px] font-semibold tracking-widest uppercase text-[#94A3B8]">{label}</p>
        <p className="text-[20px] font-bold leading-none tracking-tight text-[#0F172A] mt-1.5">{value}</p>
      </div>
    </div>
  )
}

export default function Analytics() {
  const { data: stats } = useStats()
  const { data: requests } = useRequests()
  const { data: vehicles } = useVehicles()
  const { data: fairness } = useFairness()

  const categoryData = stats?.categories ? Object.entries(stats.categories).map(([name, v]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value: v })) : []
  const urgencyData = stats?.urgencies ? Object.entries(stats.urgencies).map(([name, v]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value: v })) : []
  const avgFairness = fairness ? Math.round(fairness.reduce((a, f) => a + f.fairness_score, 0) / fairness.length) : 0

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Analytics</h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">Spoilage, fairness and throughput across the pilot</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Kpi icon={Package} label="Total requests" value={requests?.length ?? 0} tone="bg-[#F0FDF9] border-[#CCFBF1] text-[#0F766E]" />
        <Kpi icon={Truck} label="Vehicles" value={vehicles?.length ?? 0} tone="bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]" />
        <Kpi icon={TrendingUp} label="Avg fairness" value={`${avgFairness}%`} tone="bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]" />
        <Kpi icon={Scale} label="Spoilage rate" value="4.2%" tone="bg-[#EEF2FF] border-[#E0E7FF] text-[#6366F1]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Weekly delivery performance</h3>
          <p className="text-xs text-[#64748B] mt-1">Delivered vs spoiled loads</p>
          <div className="h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} barGap={6} barCategoryGap="18%">
                <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15,23,42,0.08)', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="delivered" name="Delivered" fill="#0F766E" radius={[8, 8, 0, 0]} />
                <Bar dataKey="spoiled" name="Spoiled" fill="#EF4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Spoilage & fairness trend</h3>
          <p className="text-xs text-[#64748B] mt-1">Six-month improvement trajectory</p>
          <div className="h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend}>
                <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="spoilage" name="Spoilage %" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 3, fill: '#DC2626', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="fairness" name="Fairness %" stroke="#0F766E" strokeWidth={2.5} dot={{ r: 3, fill: '#0F766E', strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Category distribution</h3>
          <div className="h-[260px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={3} dataKey="value" strokeWidth={0}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
          <h3 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">Urgency breakdown</h3>
          <div className="h-[260px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={urgencyData} layout="vertical" barSize={16} margin={{ left: 8, right: 16 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }} axisLine={false} tickLine={false} width={72} />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {urgencyData.map((_, i) => <Cell key={i} fill={['#2563EB', '#D97706', '#EA580C', '#DC2626'][i] || '#94A3B8'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
