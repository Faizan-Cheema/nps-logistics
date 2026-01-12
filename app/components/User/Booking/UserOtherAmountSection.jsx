'use client'

import { Printer, Save } from 'lucide-react'

export default function UserOtherAmountSection({ formData, handleInputChange, handleSubmit }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mt-6">
      <form onSubmit={handleSubmit}>
        {/* Other Amount Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Other Amount (Add/Subtract from total)
          </label>
          <input
            type="text"
            name="otherAmount"
            value={formData.otherAmount}
            onChange={handleInputChange}
            placeholder="Enter additional amount (+ or -)"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
          />
        </div>

        {/* Bottom Section: Total Amount and Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          {/* Total Amount Display */}
          <div className="border-2 border-sky-600 rounded-md px-6 py-3 bg-white">
            <span className="text-sm font-medium text-gray-700">Total Amount: </span>
            <span className="text-lg font-bold text-gray-900">{formData.totalAmount || 0}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              className="px-6 py-2 border-2 border-sky-600 text-sky-600 bg-white rounded-md hover:bg-sky-50 transition-colors flex items-center gap-2 font-medium"
            >
              <Printer className="w-4 h-4" />
              Print CN
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors flex items-center gap-2 font-medium shadow-md"
            >
              <Save className="w-4 h-4" />
              Save Booking
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

