'use client'

import { Activity, Database, Code, TrendingUp, Package, Users, Clock, Truck, CheckCircle2 } from 'lucide-react'

export default function AdminDashboard() {
  return (
    <div className="max-w-7xl w-full">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <img src="/nps-logo.png" alt="NPS Logo" className="h-12 w-auto" />
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-cyan-600 bg-clip-text text-transparent mb-2">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-600">Overview of system status and operations</p>
      </div>
      
      {/* Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* System Status Card */}
        <div className="bg-gradient-to-br from-sky-50 to-cyan-50 p-6 rounded-xl border border-sky-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-sky-500 to-cyan-500 rounded-lg shadow-md">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">Online</span>
            </div>
          </div>
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">System Status</h3>
          <p className="text-2xl font-bold text-sky-700 mb-1">Active</p>
          <p className="text-sm text-gray-600">All systems operational</p>
        </div>
        
        {/* Database Card */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg shadow-md">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-purple-700 uppercase tracking-wide">Connected</span>
            </div>
          </div>
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Database</h3>
          <p className="text-2xl font-bold text-purple-700 mb-1">Supabase</p>
          <p className="text-sm text-gray-600">Real-time sync active</p>
        </div>
        
        {/* Version Card */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-lg shadow-md">
              <Code className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
              <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">Live</span>
            </div>
          </div>
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Version</h3>
          <p className="text-2xl font-bold text-indigo-700 mb-1">v1.863</p>
          <p className="text-sm text-gray-600">Production release</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Total Bookings</p>
              <p className="text-xl font-bold text-gray-900">1,234</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp className="w-3 h-3" />
            <span>+12% from last month</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Active Users</p>
              <p className="text-xl font-bold text-gray-900">89</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp className="w-3 h-3" />
            <span>+5% from last week</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Truck className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">In Transit</p>
              <p className="text-xl font-bold text-gray-900">245</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-blue-600">
            <Clock className="w-3 h-3" />
            <span>Active shipments</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Delivered</p>
              <p className="text-xl font-bold text-gray-900">892</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp className="w-3 h-3" />
            <span>+18% from last month</span>
          </div>
        </div>
      </div>
      
      {/* Welcome Panel */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-sky-500 to-cyan-500 rounded-lg shadow-md">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Welcome to Admin Panel
            </h2>
            <p className="text-base text-gray-700 leading-relaxed mb-4">
              Welcome to the Admin Panel for Courier RMS. Use the navigation menu to access different modules including booking management, 
              operations, batch processing, and reporting features.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-sky-100 text-sky-700 rounded-full text-xs font-medium">Booking Management</span>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Operations</span>
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">Analytics</span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Reports</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

