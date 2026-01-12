'use client'

import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Calendar, Clock, MapPin, User, Phone, FileText, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react'
import { fetchEligibleBookings, createPickupRequest, clearPickupsError, clearPickupsSuccess } from '../../lib/store'
import Toast from '../Toast'

export default function PickupRequest() {
  const dispatch = useDispatch()
  const { eligibleBookings, isLoading, error, success } = useSelector((state) => state.pickups)
  const [selectedBooking, setSelectedBooking] = useState('')
  const [localError, setLocalError] = useState('')
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' })

  const [formData, setFormData] = useState({
    pickupAddress: '',
    pickupDate: '',
    preferredTime: '',
    contactPerson: '',
    contactPhone: '',
    specialInstructions: ''
  })

  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null)

  // Fetch available bookings
  useEffect(() => {
    dispatch(fetchEligibleBookings())
  }, [dispatch])

  // Update form when booking is selected
  useEffect(() => {
    if (selectedBooking && eligibleBookings.length > 0) {
      const booking = eligibleBookings.find(b => b.id === selectedBooking)
      if (booking) {
        setSelectedBookingDetails(booking)
        setFormData(prev => ({
          ...prev,
          pickupAddress: booking.customer?.address || '',
          contactPerson: booking.customer?.name || '',
          contactPhone: booking.customer?.phone || ''
        }))
      }
    }
  }, [selectedBooking, eligibleBookings])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    // For phone number, allow only digits and common separators, but store clean version
    let processedValue = value
    if (name === 'contactPhone') {
      // Remove all non-digit characters for storage, but allow user to type with formatting
      processedValue = value.replace(/\D/g, '')
    }
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedBooking) {
      setLocalError('Please select a booking')
      return
    }

    if (!formData.pickupAddress || !formData.pickupDate || !formData.contactPerson || !formData.contactPhone) {
      setLocalError('Please fill all required fields')
      return
    }

    try {
      setLocalError('')
      dispatch(clearPickupsError())
      dispatch(clearPickupsSuccess())
      
      const pickupData = {
        bookingId: selectedBooking,
        address: formData.pickupAddress,
        pickupDate: formData.pickupDate,
        pickupTime: formData.preferredTime,
        contactName: formData.contactPerson,
        contactPhone: formData.contactPhone,
        specialInstructions: formData.specialInstructions
      }
      
      const result = await dispatch(createPickupRequest(pickupData))
      
      if (createPickupRequest.fulfilled.match(result)) {
        // Show success toast
        const cnNumber = result.payload?.booking?.cnNumber || 'N/A'
        setToast({
          isVisible: true,
          message: `Pickup request submitted successfully! CN Number: ${cnNumber}`,
          type: 'success'
        })
        // Reset form
        setFormData({
          pickupAddress: '',
          pickupDate: '',
          preferredTime: '',
          contactPerson: '',
          contactPhone: '',
          specialInstructions: ''
        })
        setSelectedBooking('')
        setSelectedBookingDetails(null)
        // Refresh eligible bookings
        dispatch(fetchEligibleBookings())
      } else {
        setLocalError(result.payload || 'Failed to submit pickup request')
      }
    } catch (error) {
      console.error('Error submitting pickup request:', error)
      setLocalError(error.message || 'Failed to submit pickup request. Please try again.')
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'REQUESTED': 'bg-yellow-100 text-yellow-800',
      'ASSIGNED': 'bg-blue-100 text-blue-800',
      'PICKED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800'
    }
    return statusConfig[status] || 'bg-gray-100 text-gray-800'
  }

  const displayError = error || localError

  return (
    <div className="max-w-7xl w-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <img src="/nps-logo.png" alt="NPS Logo" className="h-12 w-auto" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pickup Request</h1>
        <p className="text-sm text-gray-600">Request pickup for your booked shipments</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800 font-medium">Pickup request submitted successfully!</p>
        </div>
      )}

      {/* Error Message */}
      {displayError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800 font-medium">{displayError}</p>
        </div>
      )}

      {/* Toast Notification */}
      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isVisible: false })}
        duration={3000}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Booking Selection & Status */}
        <div className="lg:col-span-1 space-y-6">
          {/* Booking Selection */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Select Booking</h2>
            
            {isLoading && eligibleBookings.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-sky-600 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CN Number / Booking <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedBooking}
                    onChange={(e) => setSelectedBooking(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white transition-colors"
                  >
                    <option value="">Select a booking...</option>
                    {eligibleBookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        {booking.cnNumber} - {booking.customer?.name} ({booking.originCity?.cityName} → {booking.destinationCity?.cityName})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedBookingDetails && (
                  <div className="bg-sky-50 rounded-md p-4 border border-sky-200">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Booking Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">CN Number:</span>
                        <span className="font-medium text-gray-900">{selectedBookingDetails.cnNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Origin:</span>
                        <span className="font-medium text-gray-900">{selectedBookingDetails.originCity?.cityName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Destination:</span>
                        <span className="font-medium text-gray-900">{selectedBookingDetails.destinationCity?.cityName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(selectedBookingDetails.status)}`}>
                          {selectedBookingDetails.status}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pickup Status */}
          {selectedBookingDetails && (
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Pickup Status</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <span className="text-sm text-gray-600">Current Status:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(selectedBookingDetails.pickupRequests?.[0]?.status || 'REQUESTED')}`}>
                    {selectedBookingDetails.pickupRequests?.[0]?.status || 'Not Requested'}
                  </span>
                </div>
                {selectedBookingDetails.pickupRequests?.[0] && (
                  <div className="text-xs text-gray-500">
                    Requested on: {new Date(selectedBookingDetails.pickupRequests[0].createdAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Pickup Details Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">Pickup Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Pickup Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Pickup Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleInputChange}
                  rows="3"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors resize-y"
                  placeholder="Enter pickup address"
                />
              </div>

              {/* Pickup Date & Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Pickup Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="pickupDate"
                    value={formData.pickupDate}
                    onChange={handleInputChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Preferred Time Slot
                  </label>
                  <select
                    name="preferredTime"
                    value={formData.preferredTime}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white transition-colors"
                  >
                    <option value="">Select time slot</option>
                    <option value="09:00-12:00">Morning (9:00 AM - 12:00 PM)</option>
                    <option value="12:00-15:00">Afternoon (12:00 PM - 3:00 PM)</option>
                    <option value="15:00-18:00">Evening (3:00 PM - 6:00 PM)</option>
                    <option value="18:00-21:00">Night (6:00 PM - 9:00 PM)</option>
                  </select>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-1" />
                    Contact Person Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                    placeholder="Enter contact person name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Contact Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleInputChange}
                    required
                    minLength={10}
                    maxLength={15}
                    pattern="[0-9]{10,15}"
                    title="Please enter a valid phone number (10-15 digits, numbers only)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                    placeholder="03001234567"
                  />
                  {formData.contactPhone && formData.contactPhone.length < 10 && (
                    <p className="mt-1 text-xs text-red-600">Phone number must be at least 10 digits</p>
                  )}
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-1" />
                  Special Instructions (Optional)
                </label>
                <textarea
                  name="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors resize-y"
                  placeholder="Any special instructions for pickup..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={isLoading || !selectedBooking}
                  className="px-6 py-3 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Request Pickup
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      pickupAddress: '',
                      pickupDate: '',
                      preferredTime: '',
                      contactPerson: '',
                      contactPhone: '',
                      specialInstructions: ''
                    })
                    setSelectedBooking('')
                    setSelectedBookingDetails(null)
                    setError('')
                  }}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

