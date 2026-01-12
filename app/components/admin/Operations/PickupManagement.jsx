'use client'

import { useState, useEffect } from 'react'
import { Calendar, Search, User, MapPin, Phone, CheckCircle, XCircle, Eye, Loader2, FileSpreadsheet, Copy, Printer, FileText, ChevronsUpDown, AlertCircle } from 'lucide-react'

export default function PickupManagement() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [cityFilter, setCityFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [entriesPerPage, setEntriesPerPage] = useState(25)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selectedPickup, setSelectedPickup] = useState(null)
  const [assignModal, setAssignModal] = useState({ isOpen: false, pickup: null })
  const [statusModal, setStatusModal] = useState({ isOpen: false, pickup: null, newStatus: '' })
  const [detailModal, setDetailModal] = useState({ isOpen: false, pickup: null })

  // Mock data
  const [pickupRequests, setPickupRequests] = useState([])

  useEffect(() => {
    fetchPickupRequests()
  }, [])

  const fetchPickupRequests = async () => {
    try {
      setLoading(true)
      // TODO: Replace with actual API call
      // const response = await fetch('/api/pickup-requests')
      // const data = await response.json()
      
      await new Promise(resolve => setTimeout(resolve, 1000))
      const mockData = [
        {
          id: 1,
          cnNumber: 'CN001234',
          customerName: 'John Doe',
          pickupAddress: '123 Main Street, Lahore',
          pickupDate: '2024-01-20',
          preferredTime: '09:00-12:00',
          contactPerson: 'John Doe',
          contactPhone: '03001234567',
          status: 'Requested',
          assignedRider: '',
          origin: 'Lahore',
          destination: 'Karachi',
          specialInstructions: 'Please call before arrival'
        },
        {
          id: 2,
          cnNumber: 'CN001235',
          customerName: 'Jane Smith',
          pickupAddress: '456 Park Avenue, Islamabad',
          pickupDate: '2024-01-21',
          preferredTime: '12:00-15:00',
          contactPerson: 'Jane Smith',
          contactPhone: '03001234568',
          status: 'Assigned',
          assignedRider: 'Rider-001 (Ahmed Ali)',
          origin: 'Islamabad',
          destination: 'Lahore',
          specialInstructions: ''
        },
        {
          id: 3,
          cnNumber: 'CN001236',
          customerName: 'Bob Johnson',
          pickupAddress: '789 Market Road, Karachi',
          pickupDate: '2024-01-19',
          preferredTime: '15:00-18:00',
          contactPerson: 'Bob Johnson',
          contactPhone: '03001234569',
          status: 'Picked',
          assignedRider: 'Rider-002 (Hassan Khan)',
          origin: 'Karachi',
          destination: 'Islamabad',
          specialInstructions: 'Gate code: 1234'
        }
      ]
      setPickupRequests(mockData)
    } catch (error) {
      console.error('Error fetching pickup requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGo = () => {
    console.log('Filtering:', { startDate, endDate, statusFilter, cityFilter })
    // TODO: Implement filtering
  }

  const handleAssignRider = (pickup) => {
    setAssignModal({ isOpen: true, pickup })
  }

  const handleConfirmAssign = async () => {
    // TODO: API call to assign rider
    console.log('Assigning rider to:', assignModal.pickup)
    setAssignModal({ isOpen: false, pickup: null })
  }

  const handleUpdateStatus = (pickup, newStatus) => {
    setStatusModal({ isOpen: true, pickup, newStatus })
  }

  const handleConfirmStatusUpdate = async () => {
    // TODO: API call to update status
    console.log('Updating status:', statusModal.pickup.cnNumber, 'to', statusModal.newStatus)
    setPickupRequests(prev =>
      prev.map(p =>
        p.id === statusModal.pickup.id
          ? { ...p, status: statusModal.newStatus }
          : p
      )
    )
    setStatusModal({ isOpen: false, pickup: null, newStatus: '' })
  }

  const handleViewDetails = (pickup) => {
    setDetailModal({ isOpen: true, pickup })
  }

  const getStatusColor = (status) => {
    const colors = {
      'Requested': 'bg-yellow-100 text-yellow-800',
      'Assigned': 'bg-blue-100 text-blue-800',
      'Picked': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const filteredRequests = pickupRequests.filter(request => {
    const matchesSearch = searchTerm === '' || 
      request.cnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === '' || request.status === statusFilter
    const matchesCity = cityFilter === '' || request.origin === cityFilter
    return matchesSearch && matchesStatus && matchesCity
  })

  const totalEntries = filteredRequests.length
  const startIndex = (currentPage - 1) * entriesPerPage
  const endIndex = startIndex + entriesPerPage
  const paginatedRequests = filteredRequests.slice(startIndex, endIndex)

  return (
    <div className="w-full max-w-full overflow-x-hidden px-2 sm:px-4 md:px-6 lg:px-8">
      {/* Logo */}
      <div className="flex items-center gap-4 mb-4">
        <img src="/nps-logo.png" alt="NPS Logo" className="h-12 w-auto" />
      </div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Pickup Management</h1>
        <p className="text-sm text-gray-600">Manage and track pickup requests</p>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 pr-8 sm:pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors"
              />
              <Calendar className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 pr-8 sm:pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors"
              />
              <Calendar className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white text-sm transition-colors"
            >
              <option value="">All Status</option>
              <option value="Requested">Requested</option>
              <option value="Assigned">Assigned</option>
              <option value="Picked">Picked</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City / Route
            </label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white text-sm transition-colors"
            >
              <option value="">All Cities</option>
              <option value="Lahore">Lahore</option>
              <option value="Karachi">Karachi</option>
              <option value="Islamabad">Islamabad</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={handleGo}
            className="px-4 sm:px-6 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium shadow-md"
          >
            GO
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 border border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <button className="px-3 sm:px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap">
              <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
              PDF
            </button>
            <button className="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap">
              <FileSpreadsheet className="w-3 h-3 sm:w-4 sm:h-4" />
              Excel
            </button>
            <button className="px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap">
              <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
              Copy
            </button>
            <button className="px-3 sm:px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap">
              <Printer className="w-3 h-3 sm:w-4 sm:h-4" />
              Print
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">Show</span>
              <select
                value={entriesPerPage}
                onChange={(e) => setEntriesPerPage(Number(e.target.value))}
                className="px-2 sm:px-3 py-1 sm:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-xs sm:text-sm"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
              <span className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">entries</span>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">Search:</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search CN or Customer..."
              className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-xs sm:text-sm min-w-[120px]"
            />
          </div>
        </div>
      </div>

      {/* Pickup Requests Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading pickup requests...</span>
          </div>
        ) : paginatedRequests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg font-medium">No pickup requests found</p>
            <p className="text-gray-500 text-sm mt-2">No requests match your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    <div className="flex items-center gap-1">
                      CN
                      <ChevronsUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Pickup Address
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Pickup Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Assigned Rider
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-200">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {request.cnNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {request.customerName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                      {request.pickupAddress}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(request.pickupDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {request.assignedRider || <span className="text-gray-400">Not assigned</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleViewDetails(request)}
                          className="p-1.5 text-sky-600 hover:bg-sky-50 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {request.status === 'Requested' && (
                          <button
                            onClick={() => handleAssignRider(request)}
                            className="px-2 py-1 text-xs bg-sky-600 text-white rounded hover:bg-sky-700 transition-colors"
                          >
                            Assign
                          </button>
                        )}
                        {request.status !== 'Picked' && request.status !== 'Cancelled' && (
                          <select
                            onChange={(e) => handleUpdateStatus(request, e.target.value)}
                            value=""
                            className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-sky-500"
                          >
                            <option value="">Update Status</option>
                            {request.status === 'Requested' && <option value="Assigned">Assign</option>}
                            {request.status === 'Assigned' && <option value="Picked">Mark as Picked</option>}
                            <option value="Cancelled">Cancel</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && paginatedRequests.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mt-4 border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
            <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
              Showing {startIndex + 1} to {Math.min(endIndex, totalEntries)} of {totalEntries} entries
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 sm:px-4 py-2 border border-gray-300 rounded-md text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={endIndex >= totalEntries}
                className="px-3 sm:px-4 py-2 border border-gray-300 rounded-md text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Rider Modal */}
      {assignModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Assign Rider</h3>
              <button
                onClick={() => setAssignModal({ isOpen: false, pickup: null })}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            {assignModal.pickup && (
              <div className="mb-6">
                <p className="text-gray-700 mb-4">Assign a rider for pickup:</p>
                <div className="bg-gray-50 rounded-md p-4 space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">CN Number:</span>
                    <span className="text-sm text-gray-900">{assignModal.pickup.cnNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">Customer:</span>
                    <span className="text-sm text-gray-900">{assignModal.pickup.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">Pickup Date:</span>
                    <span className="text-sm text-gray-900">{new Date(assignModal.pickup.pickupDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Rider
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500">
                    <option value="">Select Rider...</option>
                    <option value="Rider-001">Rider-001 (Ahmed Ali)</option>
                    <option value="Rider-002">Rider-002 (Hassan Khan)</option>
                    <option value="Rider-003">Rider-003 (Ali Raza)</option>
                  </select>
                </div>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setAssignModal({ isOpen: false, pickup: null })}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAssign}
                className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium"
              >
                Assign Rider
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {statusModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Update Status</h3>
              <button
                onClick={() => setStatusModal({ isOpen: false, pickup: null, newStatus: '' })}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            {statusModal.pickup && (
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  Are you sure you want to update status to <strong>{statusModal.newStatus}</strong>?
                </p>
                <div className="bg-gray-50 rounded-md p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">CN Number:</span>
                    <span className="text-sm text-gray-900">{statusModal.pickup.cnNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">Current Status:</span>
                    <span className={`text-sm font-semibold ${getStatusColor(statusModal.pickup.status).split(' ')[1]}`}>
                      {statusModal.pickup.status}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setStatusModal({ isOpen: false, pickup: null, newStatus: '' })}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusUpdate}
                className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium"
              >
                Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailModal.isOpen && detailModal.pickup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Pickup Request Details</h3>
              <button
                onClick={() => setDetailModal({ isOpen: false, pickup: null })}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">CN Number</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.cnNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Customer Name</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Origin</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.origin}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Destination</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.destination}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pickup Date</p>
                  <p className="font-medium text-gray-900">{new Date(detailModal.pickup.pickupDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Preferred Time</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.preferredTime}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(detailModal.pickup.status)}`}>
                    {detailModal.pickup.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Assigned Rider</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.assignedRider || 'Not assigned'}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Pickup Address</p>
                <p className="font-medium text-gray-900">{detailModal.pickup.pickupAddress}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Contact Person</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.contactPerson}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Contact Phone</p>
                  <p className="font-medium text-gray-900">{detailModal.pickup.contactPhone}</p>
                </div>
              </div>
              {detailModal.pickup.specialInstructions && (
                <div>
                  <p className="text-sm text-gray-600 mb-1">Special Instructions</p>
                  <p className="text-gray-900">{detailModal.pickup.specialInstructions}</p>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setDetailModal({ isOpen: false, pickup: null })}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

