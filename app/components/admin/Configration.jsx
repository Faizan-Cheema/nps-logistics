'use client'
import { useState, useEffect } from 'react'
import { api } from '../../lib/api'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'

export default function Configuration() {
  const [formData, setFormData] = useState({
    routeCode: '',
    staffCode: '',
    routeName: '',
    stationCode: '',
    printerConnection: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchConfiguration()
  }, [])

  const fetchConfiguration = async () => {
    try {
      const result = await api.getConfiguration()
      const data = result?.data || result

      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        setFormData({
          routeCode: data.routeCode || '',
          staffCode: data.staffCode || '',
          routeName: data.routeName || '',
          stationCode: data.stationCode || '',
          printerConnection: data.printerConnection || ''
        })
      }
    } catch (err) {
      console.error('Error fetching configuration:', err)
      setError('Failed to load system configuration.')
    } finally {
      setIsFetching(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      await api.updateConfiguration(formData)
      setSuccess('Configuration updated successfully!')
      // Refresh to get updated timestamps etc if needed, though local state is enough for now
    } catch (err) {
      console.error('Error updating configuration:', err)
      setError(err.message || 'Failed to update configuration.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 animate-spin text-sky-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <img src="/nps-logo.png" alt="NPS Logo" className="h-12 w-auto" />
        </div>
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">System Configuration</h1>
          <span className="text-sm text-green-600 font-medium">VER -1.863 LIVE</span>
        </div>
      </div>

      {(error || success) && (
        <div className={`mb-6 p-4 rounded-md flex items-center gap-3 border ${error ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'
          }`}>
          {error ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <p className="font-medium">{error || success}</p>
        </div>
      )}

      {/* System Configuration Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">System Configuration</h2>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Route Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Route Code
            </label>
            <input
              type="text"
              value={formData.routeCode}
              onChange={(e) => setFormData({ ...formData, routeCode: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter route code"
            />
          </div>

          {/* Staff Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Staff Code
            </label>
            <input
              type="text"
              value={formData.staffCode}
              onChange={(e) => setFormData({ ...formData, staffCode: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter staff identifier"
            />
          </div>

          {/* Route Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Route Name
            </label>
            <input
              type="text"
              value={formData.routeName}
              onChange={(e) => setFormData({ ...formData, routeName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter route display name"
            />
          </div>

          {/* Station Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Station Code
            </label>
            <input
              type="text"
              value={formData.stationCode}
              onChange={(e) => setFormData({ ...formData, stationCode: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter current station code"
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be used as the origin in CN Allocation and Rate Calculator
            </p>
          </div>

          {/* Printer Connection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Printer Connection
            </label>
            <input
              type="text"
              value={formData.printerConnection}
              onChange={(e) => setFormData({ ...formData, printerConnection: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter printer settings/path"
            />
          </div>

          {/* Save Configuration Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700 transition-colors shadow-md flex justify-center items-center gap-2"
            >
              {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
              Save Configuration
            </button>
          </div>
        </form>
      </div>

      {/* Configuration Info Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Configuration Info</h2>
        <ul className="space-y-2 list-disc list-inside text-gray-700">
          <li><strong>Route Code:</strong> Identifies the route for this system</li>
          <li><strong>Staff Code:</strong> Operator identification code</li>
          <li><strong>Route Name:</strong> Display name for the route</li>
          <li><strong>Station Code:</strong> Current station identifier (used as origin)</li>
          <li><strong>Printer Connection:</strong> Default printer settings</li>
        </ul>
      </div>
    </div>
  )
}


