import { useState, useEffect } from 'react'
import { useRequests } from '../hooks'
import { Search, Plus, AlertTriangle, MapPin, Scale, X } from 'lucide-react'
import axios from 'axios'

const urgencyTone = {
  low: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
  medium: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
  high: 'bg-[#FFF7ED] text-[#EA580C] border-[#FDBA74]',
  critical: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
}
const statusTone = {
  pending: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
  matched: 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]',
  in_transit: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  delivered: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
  cancelled: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
}
const catIcon = { produce: '🥬', medicine: '💊', general: '📦', perishable: '🐟' }

function RequestCard({ req, onAssign, onStatus, onView }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-center text-xl shrink-0">
            {catIcon[req.category] || '📦'}
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold leading-tight text-[#0F172A] truncate">{req.item_name}</h3>
            <p className="text-[12.5px] leading-relaxed text-[#64748B] truncate">{req.requester_name} · {req.weight_kg}kg</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${urgencyTone[req.urgency]}`}>{req.urgency}</span>
          <span className={`hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-medium border ${statusTone[req.status]}`}>{req.status.replace('_', ' ')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="flex items-center gap-2 text-[12.5px] text-[#475569] rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5">
          <MapPin size={14} className="text-[#0F766E] shrink-0" />
          <span className="truncate">{req.pickup_location}</span>
        </div>
        <div className="flex items-center gap-2 text-[12.5px] text-[#475569] rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3 py-2.5">
          <MapPin size={14} className="text-[#DC2626] shrink-0" />
          <span className="truncate">{req.drop_location}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {req.time_to_spoil_hours && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-medium">
            <AlertTriangle size={12} /> Spoils in {req.time_to_spoil_hours}h
          </span>
        )}
        {req.is_small_producer && (
          <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-[#6366F1] text-xs font-semibold">Small producer</span>
        )}
        {req.skip_count > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D97706]">
            <Scale size={12} /> {req.skip_count} prior skips
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F1F5F9]">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" /> Priority {req.priority_score}
        </span>
        <div className="flex items-center gap-2">
          {req.status === 'pending' && (
            <button onClick={() => onAssign(req.id)} className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#115E59] transition-colors">
              Assign
            </button>
          )}
          {req.status === 'matched' && (
            <button onClick={() => onStatus(req.id, 'in_transit')} className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors">
              Start transit
            </button>
          )}
          {req.status === 'in_transit' && (
            <button onClick={() => onStatus(req.id, 'delivered')} className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] transition-colors">
              Mark delivered
            </button>
          )}
          <button onClick={() => onView(req)} className="px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#334155] text-xs font-semibold hover:bg-[#F8FAFC] transition-colors">
            View
          </button>
        </div>
      </div>
    </div>
  )
}

function CreateRequestModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    item_name: '', category: 'produce', weight_kg: '', quantity: 1,
    urgency: 'medium', time_to_spoil_hours: '',
    pickup_location: '', pickup_lat: 18.81, pickup_lng: 82.72,
    drop_location: '', drop_lat: 18.85, drop_lng: 82.57,
    requester_name: '', requester_phone: '',
    is_small_producer: false, vulnerability_factor: 0, special_instructions: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/requests', {
        ...form,
        weight_kg: parseFloat(form.weight_kg),
        quantity: parseInt(form.quantity),
        time_to_spoil_hours: form.time_to_spoil_hours ? parseFloat(form.time_to_spoil_hours) : null,
        pickup_lat: parseFloat(form.pickup_lat),
        pickup_lng: parseFloat(form.pickup_lng),
        drop_lat: parseFloat(form.drop_lat),
        drop_lng: parseFloat(form.drop_lng),
        vulnerability_factor: parseFloat(form.vulnerability_factor),
      })
      onCreated()
      onClose()
    } catch { alert('Error creating request') }
  }

  const field = "w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-[13.5px] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E] transition-colors"
  const label = "block text-[11px] font-semibold tracking-wide uppercase text-[#475569] mb-1.5"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto" onClick={onClose}>
      <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[2px]" aria-hidden="true" />
      <div className="relative bg-white rounded-2xl w-full max-w-[560px] max-h-[min(90vh,720px)] my-auto overflow-hidden flex flex-col border border-[#E2E8F0] shadow-[0_16px_48px_rgba(15,23,42,0.16)]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F1F5F9] shrink-0">
          <h2 className="text-[16px] font-bold tracking-tight text-[#0F172A]">New delivery request</h2>
          <button onClick={onClose} className="w-8 h-8 grid place-items-center rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] text-[#64748B]"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto overscroll-contain px-6 py-6 space-y-5">
          <div>
            <label className={label}>Item name</label>
            <input type="text" required value={form.item_name} onChange={e => setForm({...form, item_name: e.target.value})} className={field} placeholder="Tomato Batch 15kg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className={field}>
                <option value="produce">Produce</option>
                <option value="medicine">Medicine</option>
                <option value="general">General</option>
                <option value="perishable">Perishable</option>
              </select>
            </div>
            <div>
              <label className={label}>Urgency</label>
              <select value={form.urgency} onChange={e => setForm({...form, urgency: e.target.value})} className={field}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Weight (kg)</label>
              <input type="number" step="0.1" required value={form.weight_kg} onChange={e => setForm({...form, weight_kg: e.target.value})} className={field} placeholder="15" />
            </div>
            <div>
              <label className={label}>Time to spoil (hrs)</label>
              <input type="number" step="0.5" value={form.time_to_spoil_hours} onChange={e => setForm({...form, time_to_spoil_hours: e.target.value})} className={field} placeholder="18" />
            </div>
          </div>
          <div>
            <label className={label}>Pickup location</label>
            <input type="text" required value={form.pickup_location} onChange={e => setForm({...form, pickup_location: e.target.value})} className={field} placeholder="Koraput Farm" />
          </div>
          <div>
            <label className={label}>Drop location</label>
            <input type="text" required value={form.drop_location} onChange={e => setForm({...form, drop_location: e.target.value})} className={field} placeholder="Jeypore Market" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Requester name</label>
              <input type="text" required value={form.requester_name} onChange={e => setForm({...form, requester_name: e.target.value})} className={field} placeholder="Rajesh Kumar" />
            </div>
            <div>
              <label className={label}>Phone</label>
              <input type="text" required value={form.requester_phone} onChange={e => setForm({...form, requester_phone: e.target.value})} className={field} placeholder="9876543210" />
            </div>
          </div>
          <label className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-4 py-3 cursor-pointer">
            <input type="checkbox" checked={form.is_small_producer} onChange={e => setForm({...form, is_small_producer: e.target.checked})} className="w-4 h-4 rounded border-[#CBD5E1] text-[#0F766E] focus:ring-[#0F766E]/20" />
            <span className="text-[13px] font-medium text-[#334155]">Small producer (vulnerability boost)</span>
          </label>
          <div>
            <label className={label}>Special instructions</label>
            <textarea value={form.special_instructions} onChange={e => setForm({...form, special_instructions: e.target.value})} className={`${field} h-[72px] resize-none`} placeholder="Handle with care, keep cool..." />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-[#0F766E] text-white text-[13.5px] font-semibold hover:bg-[#115E59] transition-colors">
            Create request
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Requests() {
  const { data: requests, loading, refetch } = useRequests()
  const [filter, setFilter] = useState({ status: '', category: '', search: '' })
  const [showCreate, setShowCreate] = useState(false)
  const [selectedReq, setSelectedReq] = useState(null)

  useEffect(() => {
    const locked = showCreate || !!selectedReq
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [showCreate, selectedReq])

  const filtered = (requests || []).filter(r => {
    if (filter.status && r.status !== filter.status) return false
    if (filter.category && r.category !== filter.category) return false
    if (filter.search && !`${r.item_name} ${r.requester_name}`.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  const handleAssign = async (id) => {
    try { await axios.post(`/api/requests/${id}/assign`); refetch() }
    catch (err) { alert(err.response?.data?.detail || 'No vehicle available') }
  }
  const handleStatus = async (id, status) => {
    try { await axios.post(`/api/requests/${id}/status`, { status }); refetch() }
    catch (err) { alert(err.response?.data?.detail || 'Status update failed') }
  }

  const selectCls = "px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-[13px] font-medium text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"

  return (
    <>
      <div className="space-y-6 page-enter">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>Requests</h1>
            <p className="text-[13.5px] leading-relaxed text-[#64748B] mt-1">{filtered.length} requests · sorted by priority</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-[13.5px] font-semibold hover:bg-[#115E59] transition-colors shadow-sm">
            <Plus size={16} /> New request
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input type="text" placeholder="Search by item or requester..." value={filter.search} onChange={e => setFilter({...filter, search: e.target.value})}
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[13.5px] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]" />
          </div>
          <select value={filter.status} onChange={e => setFilter({...filter, status: e.target.value})} className={selectCls}>
            <option value="">All status</option>
            <option value="pending">Pending</option>
            <option value="matched">Matched</option>
            <option value="in_transit">In transit</option>
            <option value="delivered">Delivered</option>
          </select>
          <select value={filter.category} onChange={e => setFilter({...filter, category: e.target.value})} className={selectCls}>
            <option value="">All categories</option>
            <option value="produce">Produce</option>
            <option value="medicine">Medicine</option>
            <option value="general">General</option>
            <option value="perishable">Perishable</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-[212px] rounded-2xl skeleton border border-[#E2E8F0]" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map(req => <RequestCard key={req.id} req={req} onAssign={handleAssign} onStatus={handleStatus} onView={setSelectedReq} />)}
          </div>
        )}
      </div>

      {showCreate && <CreateRequestModal onClose={() => setShowCreate(false)} onCreated={refetch} />}

      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto" onClick={() => setSelectedReq(null)}>
          <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[2px]" aria-hidden="true" />
          <div className="relative bg-white rounded-2xl w-full max-w-[480px] my-auto border border-[#E2E8F0] shadow-[0_16px_48px_rgba(15,23,42,0.16)] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-[#F1F5F9] flex items-center justify-between gap-4">
              <h2 className="text-[15px] font-bold tracking-tight text-[#0F172A] truncate">{selectedReq.item_name}</h2>
              <button onClick={() => setSelectedReq(null)} className="w-8 h-8 grid place-items-center rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] text-[#64748B]"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-3">
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Category</p>
                  <p className="text-[13px] font-semibold text-[#0F172A] mt-1 capitalize">{selectedReq.category}</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-3">
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Weight</p>
                  <p className="text-[13px] font-semibold text-[#0F172A] mt-1">{selectedReq.weight_kg}kg</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-3">
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">Urgency</p>
                  <p className="text-[13px] font-semibold text-[#0F172A] mt-1 capitalize">{selectedReq.urgency}</p>
                </div>
                <div className="rounded-xl bg-[#F0FDF9] border border-[#CCFBF1] px-3.5 py-3">
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-[#0F766E]">Priority</p>
                  <p className="text-[13px] font-bold text-[#0F766E] mt-1">{selectedReq.priority_score}</p>
                </div>
              </div>
              <div className="space-y-3 pt-1">
                <div><p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">From</p><p className="text-[13.5px] font-medium text-[#0F172A] mt-1">{selectedReq.pickup_location}</p></div>
                <div><p className="text-[11px] font-semibold tracking-wide uppercase text-[#94A3B8]">To</p><p className="text-[13.5px] font-medium text-[#0F172A] mt-1">{selectedReq.drop_location}</p></div>
              </div>
              {selectedReq.status === 'pending' && (
                <button onClick={() => { handleAssign(selectedReq.id); setSelectedReq(null) }} className="w-full py-3 rounded-xl bg-[#0F766E] text-white text-[13.5px] font-semibold hover:bg-[#115E59] transition-colors">
                  Auto-assign vehicle
                </button>
              )}
              {selectedReq.status === 'matched' && (
                <button onClick={() => { handleStatus(selectedReq.id, 'in_transit'); setSelectedReq(null) }} className="w-full py-3 rounded-xl bg-[#D97706] text-white text-[13.5px] font-semibold hover:bg-[#B45309] transition-colors">
                  Mark in transit
                </button>
              )}
              {selectedReq.status === 'in_transit' && (
                <button onClick={() => { handleStatus(selectedReq.id, 'delivered'); setSelectedReq(null) }} className="w-full py-3 rounded-xl bg-[#059669] text-white text-[13.5px] font-semibold hover:bg-[#047857] transition-colors">
                  Mark delivered → moves to History
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
