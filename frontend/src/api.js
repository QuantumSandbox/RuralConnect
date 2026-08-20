import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export const getDashboard = () => api.get('/dashboard')
export const getRequests = (params) => api.get('/requests', { params })
export const getRequest = (id) => api.get(`/requests/${id}`)
export const createRequest = (data) => api.post('/requests', data)
export const updateRequest = (id, data) => api.put(`/requests/${id}`, data)
export const deleteRequest = (id) => api.delete(`/requests/${id}`)
export const autoAssign = (id) => api.post(`/requests/${id}/assign`)

export const getVehicles = (params) => api.get('/vehicles', { params })
export const getVehicle = (id) => api.get(`/vehicles/${id}`)
export const createVehicle = (data) => api.post('/vehicles', data)

export const getPickupPoints = () => api.get('/pickup-points')
export const getPickupPoint = (id) => api.get(`/pickup-points/${id}`)
export const createPickupPoint = (data) => api.post('/pickup-points', data)

export const getRoutes = () => api.get('/routes')
export const optimizeRoute = (requestId) => api.post(`/routes/optimize/${requestId}`)

export const getFairness = () => api.get('/fairness')
export const getAllocations = () => api.get('/allocations')
export const getStats = () => api.get('/stats')

export default api
