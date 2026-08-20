import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, Truck, MapPin, Route, BarChart3, Scale, Leaf, Wifi, WifiOff, History } from 'lucide-react'
import { useState, useEffect } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/requests', icon: Package, label: 'Requests' },
  { to: '/vehicles', icon: Truck, label: 'Vehicles' },
  { to: '/pickup-points', icon: MapPin, label: 'Pickup Points' },
  { to: '/routes', icon: Route, label: 'Route Map' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/fairness', icon: Scale, label: 'Fairness Log' },
  { to: '/history', icon: History, label: 'History' },
]

export default function Sidebar() {
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  return (
    <aside className="w-[272px] bg-white border-r border-[#E2E8F0] flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* brand */}
      <div className="px-6 pt-7 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#0F766E] flex items-center justify-center shadow-sm shrink-0">
            <Leaf size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-[15px] leading-none tracking-tight text-[#0F172A]" style={{ fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>
              RuralConnect
            </h1>
            <p className="text-[11px] font-medium tracking-wide text-[#94A3B8] mt-0.5">Last-Mile Network</p>
          </div>
        </div>
      </div>

      {/* nav */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-widest text-[#94A3B8] uppercase">Menu</p>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium leading-none transition-colors ${
                isActive
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`
            }
          >
            <item.icon size={18} strokeWidth={2} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* status */}
      <div className="p-4">
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${online ? 'bg-emerald-500 dot-pulse' : 'bg-red-400'}`} />
            {online ? <Wifi size={14} className="text-emerald-600" /> : <WifiOff size={14} className="text-red-400" />}
            <span className={`text-xs font-semibold ${online ? 'text-emerald-700' : 'text-red-500'}`}>
              {online ? 'Online' : 'Offline'}
            </span>
            <span className="ml-auto text-[11px] text-[#94A3B8]">{online ? 'Synced' : 'Queued'}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#64748B] mt-2">
            {online ? 'All changes are synced to the network.' : 'Changes will sync when back online.'}
          </p>
        </div>
        <p className="text-[11px] text-center text-[#94A3B8] mt-3">v1.0 · Koraput Pilot</p>
      </div>
    </aside>
  )
}
