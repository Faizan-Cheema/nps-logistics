'use client'

import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Info, X, Package, Loader2, CheckCircle, AlertCircle, ArrowLeft, Lock } from 'lucide-react'
import { fetchBookingById, updateBooking, clearBookingsError } from '../../lib/store'
import Toast from '../Toast'

export default function EditBooking({ selectedShipment, setActivePage, setSelectedShipment }) {
  const dispatch = useDispatch()
  const { isLoading, error, currentBooking } = useSelector((state) => state.bookings)
  const [success, setSuccess] = useState(false)
  const [localError, setLocalError] = useState('')
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' })
  const [formData, setFormData] = useState({
    cn: '',
    origin: '',
    destination: '',
    bookingDate: '',
    consigneeName: '',
    consigneePhone: '',
    consigneeEmail: '',
    consigneeAddress: '',
    shipperName: '',
    shipperPhone: '',
    shipperEmail: '',
    shipperCnic: '',
    shipperAddress: '',
    pieces: '',
    packingType: '',
    weight: '',
    declareValue: '',
    productType: '',
    dimsL: '',
    dimsW: '',
    dimsH: '',
    kg: '',
    chargableWeight: '',
    freightCharges: '',
    insurancePremium: '',
    otherCharges: '',
    airwayBillFee: '',
    fuelSurcharge: '',
    payMode: '',
    salesTax: '',
    totalCharges: '',
    serviceType: '',
    dcReference: '',
    recheckWeight: '',
    deliveryType: '',
    description: '',
    haveDc: false
  })

  // Fetch booking data on mount
  useEffect(() => {
    const bookingId = selectedShipment?.id || selectedShipment?.originalBooking?.id
    
    if (bookingId) {
      dispatch(fetchBookingById(bookingId))
    }
  }, [selectedShipment, dispatch])

  // Populate form when booking data is loaded
  useEffect(() => {
    const booking = currentBooking || selectedShipment?.originalBooking || selectedShipment
    
    if (booking) {
      // Calculate chargeable weight
      const chargeableWeight = booking.chargeableWeight || booking.weight || 0
      
      // Get booking amounts
      const bookingTotalAmount = parseFloat(booking.totalAmount) || 0
      const bookingRate = parseFloat(booking.rate) || 0
      
      // Map payment mode
      let payMode = 'Prepaid'
      if (booking.paymentMode === 'COD') {
        payMode = 'COD'
      } else if (booking.paymentMode === 'TOPAY') {
        payMode = 'Credit'
      }

      // Try to extract additional info from description if stored there
      // Format: "packingType:Box|productType:Electronics|deliveryType:Door to Door|shipperCnic:35202-1234567-1|dimsL:10|dimsW:20|dimsH:30|insurancePremium:100|otherCharges:50|airwayBillFee:25|fuelSurcharge:15|salesTax:10|Actual Description"
      let packingType = ''
      let productType = ''
      let deliveryType = ''
      let recheckWeight = ''
      let shipperCnic = ''
      let dimsL = ''
      let dimsW = ''
      let dimsH = ''
      let extractedInsurancePremium = ''
      let extractedOtherCharges = ''
      let extractedAirwayBillFee = ''
      let extractedFuelSurcharge = ''
      let extractedSalesTax = ''
      let actualDescription = ''
      
      if (booking.description) {
        const descParts = booking.description.split('|')
        descParts.forEach(part => {
          if (part.includes('packingType:')) {
            packingType = part.split('packingType:')[1]?.trim() || ''
          } else if (part.includes('productType:')) {
            productType = part.split('productType:')[1]?.trim() || ''
          } else if (part.includes('deliveryType:')) {
            deliveryType = part.split('deliveryType:')[1]?.trim() || ''
          } else if (part.includes('recheckWeight:')) {
            recheckWeight = part.split('recheckWeight:')[1]?.trim() || ''
          } else if (part.includes('shipperCnic:')) {
            shipperCnic = part.split('shipperCnic:')[1]?.trim() || ''
          } else if (part.includes('dimsL:')) {
            dimsL = part.split('dimsL:')[1]?.trim() || ''
          } else if (part.includes('dimsW:')) {
            dimsW = part.split('dimsW:')[1]?.trim() || ''
          } else if (part.includes('dimsH:')) {
            dimsH = part.split('dimsH:')[1]?.trim() || ''
          } else if (part.includes('insurancePremium:')) {
            extractedInsurancePremium = part.split('insurancePremium:')[1]?.trim() || ''
          } else if (part.includes('otherCharges:')) {
            extractedOtherCharges = part.split('otherCharges:')[1]?.trim() || ''
          } else if (part.includes('airwayBillFee:')) {
            extractedAirwayBillFee = part.split('airwayBillFee:')[1]?.trim() || ''
          } else if (part.includes('fuelSurcharge:')) {
            extractedFuelSurcharge = part.split('fuelSurcharge:')[1]?.trim() || ''
          } else if (part.includes('salesTax:')) {
            extractedSalesTax = part.split('salesTax:')[1]?.trim() || ''
          } else if (part && !part.includes(':')) {
            // This is the actual description text (no colon means it's not a metadata field)
            // Append to actualDescription if it exists, otherwise set it
            actualDescription = actualDescription ? `${actualDescription} ${part.trim()}` : part.trim()
          }
        })
      }
      
      // If no extracted values, use calculated approximations as fallback
      const otherChargesTotal = bookingTotalAmount > bookingRate ? (bookingTotalAmount - bookingRate) : 0
      
      // Use extracted values if available, otherwise use calculated approximations
      const finalInsurancePremium = extractedInsurancePremium || (otherChargesTotal > 0 ? (otherChargesTotal * 0.2).toFixed(2) : '')
      const finalOtherCharges = extractedOtherCharges || (otherChargesTotal > 0 ? (otherChargesTotal * 0.3).toFixed(2) : '')
      const finalAirwayBillFee = extractedAirwayBillFee || (otherChargesTotal > 0 ? (otherChargesTotal * 0.2).toFixed(2) : '')
      const finalFuelSurcharge = extractedFuelSurcharge || (otherChargesTotal > 0 ? (otherChargesTotal * 0.2).toFixed(2) : '')
      const finalSalesTax = extractedSalesTax || (otherChargesTotal > 0 ? (otherChargesTotal * 0.1).toFixed(2) : '')

      setFormData({
        cn: booking.cnNumber || '',
        origin: booking.originCity?.cityName || '',
        destination: booking.destinationCity?.cityName || '',
        bookingDate: booking.bookingDate ? new Date(booking.bookingDate).toISOString().split('T')[0] : '',
        consigneeName: booking.consigneeName || '',
        consigneePhone: booking.consigneePhone || '',
        consigneeEmail: booking.consigneeEmail || '',
        consigneeAddress: booking.consigneeAddress || '',
        shipperName: booking.customer?.name || '',
        shipperPhone: booking.customer?.phone || '',
        shipperEmail: booking.customer?.email || '',
        shipperCnic: shipperCnic, // Extracted from description
        shipperAddress: booking.customer?.address || '',
        pieces: booking.pieces?.toString() || '',
        packingType: packingType,
        weight: booking.weight?.toString() || '',
        declareValue: booking.declaredValue?.toString() || '',
        productType: productType,
        dimsL: dimsL,
        dimsW: dimsW,
        dimsH: dimsH,
        kg: chargeableWeight.toString(), // Use chargeable weight as kg
        chargableWeight: chargeableWeight.toString(),
        freightCharges: bookingRate.toString(),
        insurancePremium: finalInsurancePremium,
        otherCharges: finalOtherCharges,
        airwayBillFee: finalAirwayBillFee,
        fuelSurcharge: finalFuelSurcharge,
        payMode: payMode,
        salesTax: finalSalesTax,
        totalCharges: bookingTotalAmount.toString(),
        serviceType: booking.service?.serviceName || '',
        dcReference: booking.dcReferenceNo || '',
        recheckWeight: recheckWeight || booking.weight?.toString() || '',
        deliveryType: deliveryType || 'Door to Door', // Default if not found
        description: actualDescription || booking.description?.split('|').find(d => !d.includes(':')) || booking.description || '',
        haveDc: !!booking.dcReferenceNo
      })
    }
  }, [currentBooking, selectedShipment])

  // Check if booking is editable based on status
  const bookingStatus = currentBooking?.status || selectedShipment?.status
  const isEditable = bookingStatus === 'BOOKED' || bookingStatus === 'AT_HUB'
  const isReadOnly = !isEditable

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    if (localError || error) {
      setLocalError('')
      dispatch(clearBookingsError())
    }
  }

  const transformFormDataForAPI = (data) => {
    // Map payment mode
    let paymentMode = 'PREPAID'
    if (data.payMode === 'COD' || data.payMode === 'CASH_ON_DELIVERY') {
      paymentMode = 'COD'
    } else if (data.payMode === 'Credit' || data.payMode === 'TOPAY') {
      paymentMode = 'TOPAY'
    }

    // Calculate chargeable weight (use provided or default to weight)
    const chargeableWeight = parseFloat(data.chargableWeight) || parseFloat(data.weight) || 0
    
    // Calculate total amount (use provided or calculate)
    const totalAmount = parseFloat(data.totalCharges) || 0

    return {
      consigneeName: data.consigneeName,
      consigneePhone: data.consigneePhone,
      consigneeEmail: data.consigneeEmail || undefined,
      consigneeAddress: data.consigneeAddress,
      shipperName: data.shipperName,
      shipperPhone: data.shipperPhone,
      shipperEmail: data.shipperEmail || undefined,
      shipperCnic: data.shipperCnic || undefined,
      shipperAddress: data.shipperAddress,
      weight: parseFloat(data.weight) || undefined,
      pieces: parseInt(data.pieces) || undefined,
      chargeableWeight: chargeableWeight || undefined,
      declaredValue: data.declareValue ? parseFloat(data.declareValue) : undefined,
      paymentMode: paymentMode,
      codAmount: paymentMode === 'COD' ? (parseFloat(data.totalCharges) || 0) : undefined,
      rate: parseFloat(data.freightCharges) || undefined,
      totalAmount: totalAmount || undefined,
      dcReferenceNo: data.dcReference?.trim() || undefined,
      // Store additional form fields in description for later retrieval
      // Format: "packingType:Box|productType:Electronics|deliveryType:Door to Door|recheckWeight:2.5|shipperCnic:35202-1234567-1|dimsL:10|dimsW:20|dimsH:30|insurancePremium:100|otherCharges:50|airwayBillFee:25|fuelSurcharge:15|salesTax:10|Actual Description"
      description: [
        data.packingType ? `packingType:${data.packingType}` : '',
        data.productType ? `productType:${data.productType}` : '',
        data.deliveryType ? `deliveryType:${data.deliveryType}` : '',
        data.recheckWeight ? `recheckWeight:${data.recheckWeight}` : '',
        data.shipperCnic ? `shipperCnic:${data.shipperCnic}` : '',
        data.dimsL ? `dimsL:${data.dimsL}` : '',
        data.dimsW ? `dimsW:${data.dimsW}` : '',
        data.dimsH ? `dimsH:${data.dimsH}` : '',
        data.insurancePremium ? `insurancePremium:${data.insurancePremium}` : '',
        data.otherCharges ? `otherCharges:${data.otherCharges}` : '',
        data.airwayBillFee ? `airwayBillFee:${data.airwayBillFee}` : '',
        data.fuelSurcharge ? `fuelSurcharge:${data.fuelSurcharge}` : '',
        data.salesTax ? `salesTax:${data.salesTax}` : '',
        data.description?.trim() || ''
      ].filter(Boolean).join('|') || undefined,
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSuccess(false)
    setLocalError('')
    dispatch(clearBookingsError())

    if (!isEditable) {
      setLocalError('This booking cannot be edited. Only bookings with status BOOKED or PICKUP_REQUESTED can be edited.')
      return
    }

    const bookingId = selectedShipment?.id || selectedShipment?.originalBooking?.id || currentBooking?.id
    
    if (!bookingId) {
      setLocalError('No booking ID found')
      return
    }

    try {
      const updateData = transformFormDataForAPI(formData)
      const result = await dispatch(updateBooking({ id: bookingId, bookingData: updateData }))
      
      if (updateBooking.fulfilled.match(result)) {
        setSuccess(true)
        setToast({
          isVisible: true,
          message: 'Booking updated successfully!',
          type: 'success'
        })
        // Refresh booking data to get updated values
        await dispatch(fetchBookingById(bookingId))
        setTimeout(() => {
          setSuccess(false)
          setActivePage?.('My Shipments')
        }, 2000)
      } else {
        const errorMsg = result.payload || result.error?.message || 'Failed to update booking'
        setLocalError(errorMsg)
        setToast({
          isVisible: true,
          message: errorMsg,
          type: 'error'
        })
      }
    } catch (error) {
      console.error('Error updating booking:', error)
      setLocalError(error.message || 'Failed to update booking')
    }
  }

  const handleBack = () => {
    setSelectedShipment?.(null)
    setActivePage?.('My Shipments')
  }

  return (
    <div className="max-w-7xl w-full">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <img src="/nps-logo.png" alt="NPS Logo" className="h-12 w-auto" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Booking</h1>
        <p className="text-sm text-gray-600">Update shipment booking details</p>
      </div>

      {/* Read-only Warning */}
      {isReadOnly && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
          <Lock className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-yellow-800 font-medium mb-1">Booking cannot be edited</p>
            <p className="text-yellow-700 text-sm">
              This booking has status "{bookingStatus}" and can only be edited when status is "BOOKED" or "PICKUP_REQUESTED".
            </p>
          </div>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800 font-medium">Booking updated successfully! Redirecting...</p>
        </div>
      )}

      {/* Error Message */}
      {(error || localError) && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-800">{error || localError}</p>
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

      <form onSubmit={handleSubmit}>
        {/* Top Shipment Detail Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Shipment Detail</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* CN NUMBER - Locked */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CN NUMBER
              </label>
              <input
                type="text"
                value={formData.cn}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
              />
            </div>

            {/* ORIGIN - Locked */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ORIGIN
              </label>
              <input
                type="text"
                value={formData.origin}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
              />
            </div>

            {/* DESTINATION - Locked */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                DESTINATION
              </label>
              <input
                type="text"
                value={formData.destination}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Consignee Details Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Consignee Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* CONSIGNEE NAME */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                NAME <span className="text-red-500">*</span>
                <Info className="w-4 h-4 text-sky-500" />
              </label>
              <input
                type="text"
                name="consigneeName"
                value={formData.consigneeName}
                onChange={handleInputChange}
                required
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* CONSIGNEE PHONE */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                PHONE <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="consigneePhone"
                value={formData.consigneePhone}
                onChange={handleInputChange}
                required
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* CONSIGNEE EMAIL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                EMAIL
              </label>
              <input
                type="email"
                name="consigneeEmail"
                value={formData.consigneeEmail}
                onChange={handleInputChange}
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* Empty column for spacing */}
            <div></div>

            {/* CONSIGNEE ADDRESS - Full width */}
            <div className="md:col-span-2 lg:col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ADDRESS <span className="text-red-500">*</span>
              </label>
              <textarea
                name="consigneeAddress"
                value={formData.consigneeAddress}
                onChange={handleInputChange}
                required
                rows="3"
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-y transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              ></textarea>
            </div>
          </div>
        </div>

        {/* Shipper Details Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Shipper Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* SHIPPER NAME */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                NAME <span className="text-red-500">*</span>
                <Info className="w-4 h-4 text-sky-500" />
              </label>
              <input
                type="text"
                name="shipperName"
                value={formData.shipperName}
                onChange={handleInputChange}
                required
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* SHIPPER PHONE */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                PHONE <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="shipperPhone"
                value={formData.shipperPhone}
                onChange={handleInputChange}
                required
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* SHIPPER EMAIL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                EMAIL
              </label>
              <input
                type="email"
                name="shipperEmail"
                value={formData.shipperEmail}
                onChange={handleInputChange}
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* SHIPPER CNIC */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CNIC
              </label>
              <input
                type="text"
                name="shipperCnic"
                value={formData.shipperCnic}
                onChange={handleInputChange}
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>

            {/* SHIPPER ADDRESS - Full width */}
            <div className="md:col-span-2 lg:col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ADDRESS <span className="text-red-500">*</span>
              </label>
              <textarea
                name="shipperAddress"
                value={formData.shipperAddress}
                onChange={handleInputChange}
                required
                rows="3"
                disabled={isReadOnly}
                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-y transition-colors ${
                  isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                }`}
              ></textarea>
            </div>
          </div>
        </div>

        {/* Bottom Shipment Details Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Shipment Details</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 table-fixed">
              <colgroup>
                <col className="w-1/4" />
                <col className="w-1/4" />
                <col className="w-1/4" />
                <col className="w-1/4" />
              </colgroup>
              <tbody>
                {/* Row 1: PIECES, PACKING TYPE, WGT(KG), DECLARE VALUE */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PIECES <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="pieces"
                      value={formData.pieces}
                      onChange={handleInputChange}
                      required
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PACKING TYPE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="packingType"
                      value={formData.packingType}
                      onChange={handleInputChange}
                      required
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      WGT(KG) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      DECLARE VALUE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="declareValue"
                      value={formData.declareValue}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                </tr>

                {/* Row 2: PRODUCT TYPE, DIMS */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PRODUCT TYPE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="productType"
                      value={formData.productType}
                      onChange={handleInputChange}
                      required
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          DIMS L
                        </label>
                        <input
                          type="number"
                          name="dimsL"
                          value={formData.dimsL}
                          onChange={handleInputChange}
                          disabled={isReadOnly}
                          className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors ${
                            isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          DIMS W
                        </label>
                        <input
                          type="number"
                          name="dimsW"
                          value={formData.dimsW}
                          onChange={handleInputChange}
                          disabled={isReadOnly}
                          className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors ${
                            isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          DIMS H
                        </label>
                        <input
                          type="number"
                          name="dimsH"
                          value={formData.dimsH}
                          onChange={handleInputChange}
                          disabled={isReadOnly}
                          className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors ${
                            isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          KG
                        </label>
                        <input
                          type="number"
                          name="kg"
                          value={formData.kg}
                          onChange={handleInputChange}
                          step="0.01"
                          disabled={isReadOnly}
                          className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm transition-colors ${
                            isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>
                    </div>
                  </td>
                </tr>

                {/* Row 3: CHARGABLE WEIGHT, FREIGHT CHARGES, INSURANCE PREMIUM */}
                <tr className="bg-amber-50">
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-2">
                      CHARGABLE WEIGHT
                      <span className="text-gray-500">@</span>
                    </label>
                    <input
                      type="number"
                      name="chargableWeight"
                      value={formData.chargableWeight}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      FREIGHT CHARGES
                    </label>
                    <input
                      type="number"
                      name="freightCharges"
                      value={formData.freightCharges}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      INSURANCE PREMIUM
                    </label>
                    <input
                      type="number"
                      name="insurancePremium"
                      value={formData.insurancePremium}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                </tr>

                {/* Row 4: OTHER CHARGES, AIRWAY BILL FEE, FUEL SURCHARGE */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      OTHER CHARGES
                    </label>
                    <input
                      type="number"
                      name="otherCharges"
                      value={formData.otherCharges}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      AIRWAY BILL FEE
                    </label>
                    <input
                      type="number"
                      name="airwayBillFee"
                      value={formData.airwayBillFee}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      FUEL SURCHARGE
                    </label>
                    <input
                      type="number"
                      name="fuelSurcharge"
                      value={formData.fuelSurcharge}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                </tr>

                {/* Row 5: PAY MODE, SALES TAX, TOTAL CHARGES */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PAY MODE <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="payMode"
                      value={formData.payMode}
                      onChange={handleInputChange}
                      required
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    >
                      <option value="">Select Pay Mode</option>
                      <option value="COD">COD (Cash on Delivery)</option>
                      <option value="Prepaid">Prepaid</option>
                      <option value="Credit">Credit</option>
                    </select>
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SALES TAX
                    </label>
                    <input
                      type="number"
                      name="salesTax"
                      value={formData.salesTax}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      TOTAL CHARGES / FOD / CASH
                    </label>
                    <input
                      type="number"
                      name="totalCharges"
                      value={formData.totalCharges}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                </tr>

                {/* Row 6: SERVICE TYPE, BOOKING DATE */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SERVICE TYPE
                    </label>
                    <input
                      type="text"
                      value={formData.serviceType}
                      readOnly
                      className="w-full px-2 py-1 border border-gray-300 rounded bg-gray-50 cursor-not-allowed"
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      BOOKING DATE
                    </label>
                    <input
                      type="date"
                      value={formData.bookingDate}
                      readOnly
                      className="w-full px-2 py-1 border border-gray-300 rounded bg-gray-50 cursor-not-allowed"
                    />
                  </td>
                </tr>

                {/* Row 7: PACKING TYPE, DC / REFERENCE NO, RECHECK WEIGHT */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PACKING TYPE
                    </label>
                    <select
                      name="packingType"
                      value={formData.packingType}
                      onChange={handleInputChange}
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    >
                      <option value="">Select Packing Type</option>
                      <option value="Average">Average</option>
                      <option value="Box">Box</option>
                      <option value="Envelope">Envelope</option>
                      <option value="Pallet">Pallet</option>
                    </select>
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        DC / REFERENCE NO
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name="haveDc"
                          checked={formData.haveDc}
                          onChange={handleInputChange}
                          disabled={isReadOnly}
                          className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Have DC?</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      name="dcReference"
                      value={formData.dcReference}
                      onChange={handleInputChange}
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                  <td className="border border-gray-300 p-3 align-top w-1/4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      RECHECK WEIGHT
                    </label>
                    <input
                      type="number"
                      name="recheckWeight"
                      value={formData.recheckWeight}
                      onChange={handleInputChange}
                      step="0.01"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    />
                  </td>
                </tr>

                {/* Row 8: DELIVERY TYPE, DESCRIPTION */}
                <tr>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      DELIVERY TYPE <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="deliveryType"
                      value={formData.deliveryType}
                      onChange={handleInputChange}
                      required
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    >
                      <option value="">Select Delivery Type</option>
                      <option value="Door to Door">Door to Door</option>
                      <option value="Door to Station">Door to Station</option>
                      <option value="Station to Door">Station to Door</option>
                      <option value="Station to Station">Station to Station</option>
                    </select>
                  </td>
                  <td className="border border-gray-300 p-3 align-top" colSpan="2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      DESCRIPTION
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                      disabled={isReadOnly}
                      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-y transition-colors ${
                        isReadOnly ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    ></textarea>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-end mb-6">
          <button
            type="button"
            onClick={handleBack}
            className="flex-1 sm:flex-initial px-6 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to My Shipments</span>
          </button>
          <button
            type="submit"
            disabled={isLoading || isReadOnly}
            className="flex-1 sm:flex-initial px-6 py-3 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Update Booking</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
