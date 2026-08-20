import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Requests from './components/Requests'
import Vehicles from './components/Vehicles'
import PickupPoints from './components/PickupPoints'
import RouteMap from './components/RouteMap'
import Analytics from './components/Analytics'
import FairnessLog from './components/FairnessLog'
import History from './components/History'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#F8FAFC] flex">
        <Sidebar />
        <main className="flex-1 ml-[272px] min-w-0">
          <div className="max-w-[1280px] mx-auto px-8 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/pickup-points" element={<PickupPoints />} />
            <Route path="/routes" element={<RouteMap />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/fairness" element={<FairnessLog />} />
            <Route path="/history" element={<History />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
