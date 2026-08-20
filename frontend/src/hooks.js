import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const API_BASE = '/api'

export function useApi(endpoint) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    let cancelled = false

    async function fetchData() {
      try {
        if (!cancelled) setError(null)
        const res = await axios.get(`${API_BASE}${endpoint}`)
        if (!cancelled && mountedRef.current) setData(res.data)
      } catch (err) {
        if (!cancelled && mountedRef.current) setError(err.message)
      } finally {
        if (!cancelled && mountedRef.current) setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [endpoint])

  const refetch = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_BASE}${endpoint}`)
      setData(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { data, loading, error, refetch }
}

export function useDashboard() {
  return useApi('/dashboard')
}

export function useRequests(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  ).toString()
  return useApi(`/requests${qs ? '?' + qs : ''}`)
}

export function useVehicles(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  ).toString()
  return useApi(`/vehicles${qs ? '?' + qs : ''}`)
}

export function usePickupPoints() {
  return useApi('/pickup-points')
}

export function useFairness() {
  return useApi('/fairness')
}

export function useAllocations() {
  return useApi('/allocations')
}

export function useStats() {
  return useApi('/stats')
}
