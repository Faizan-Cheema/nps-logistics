'use client'

import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from './api'

// Auth Slice
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    isLoading: false,
    error: null,
    isAuthenticated: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    },
    setCredentials: (state, action) => {
      const { token, user } = action.payload
      state.token = token
      state.user = user
      state.isAuthenticated = true
      state.error = null
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
      }
    },
    clearError: (state) => {
      state.error = null
    },
    loadFromStorage: (state) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token')
        const userStr = localStorage.getItem('user')
        if (token && userStr) {
          try {
            state.token = token
            state.user = JSON.parse(userStr)
            state.isAuthenticated = true
          } catch (error) {
            // If parsing fails, clear storage
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            state.token = null
            state.user = null
            state.isAuthenticated = false
          }
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        console.log('Login fulfilled payload:', action.payload) // Debug log
        
        // Handle different response structures
        // Check nested structures: data.access_token, data.token, etc.
        const payload = action.payload
        const token = payload?.access_token 
          || payload?.token 
          || payload?.accessToken
          || payload?.data?.access_token
          || payload?.data?.token
          || payload?.data?.accessToken
        
        const user = payload?.user 
          || payload?.data?.user 
          || payload?.data
          || {}
        
        console.log('Extracted token:', token ? 'Found' : 'NOT FOUND') // Debug log
        console.log('Extracted user:', user) // Debug log
        
        if (!token) {
          console.error('Token not found in response. Full payload:', payload) // Debug log
          state.error = 'Invalid login response: token not found. Please check server response.'
          state.isAuthenticated = false
          return
        }
        
        state.token = token
        state.user = user
        state.isAuthenticated = true
        state.error = null
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          console.log('Token stored in localStorage:', localStorage.getItem('token') ? 'Success' : 'Failed') // Debug log
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
        state.isAuthenticated = false
      })
    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false
        state.error = null
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

// Async Thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const data = await api.login(username, password)
      console.log('Login API response:', data) // Debug log
      // Check if data has the expected structure
      if (!data) {
        return rejectWithValue('No data received from server')
      }
      return data
    } catch (error) {
      console.error('Login error:', error) // Debug log
      return rejectWithValue(error.message)
    }
  }
)

export const registerUser = createAsyncThunk(
  'auth/register',
  async (registrationData, { rejectWithValue }) => {
    try {
      // Support both old format (username, password) and new format (object with all fields)
      const payload = typeof registrationData === 'object' && !registrationData.username
        ? registrationData
        : { username: registrationData.username, password: registrationData.password, ...registrationData }
      
      const data = await api.register(
        payload.username,
        payload.password,
        payload.email,
        payload.role,
        payload.name,
        payload.phone,
        payload.cityId
      )
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const { logout, setCredentials, clearError, loadFromStorage } = authSlice.actions

// Bookings Slice
const bookingsSlice = createSlice({
  name: 'bookings',
  initialState: {
    bookings: [],
    currentBooking: null,
    isLoading: false,
    error: null,
    pagination: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setCurrentBooking: (state, action) => {
      state.currentBooking = action.payload
    },
    clearCurrentBooking: (state) => {
      state.currentBooking = null
    },
  },
  extraReducers: (builder) => {
    // Fetch bookings
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.isLoading = false
        state.bookings = action.payload.data
        state.pagination = action.payload.pagination
        state.error = null
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Create booking
    builder
      .addCase(createBooking.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isLoading = false
        state.bookings.unshift(action.payload)
        state.error = null
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Fetch single booking
    builder
      .addCase(fetchBookingById.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchBookingById.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentBooking = action.payload
        state.error = null
      })
      .addCase(fetchBookingById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Update booking
    builder
      .addCase(updateBooking.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateBooking.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.bookings.findIndex(b => b.id === action.payload.id)
        if (index !== -1) {
          state.bookings[index] = action.payload
        }
        if (state.currentBooking?.id === action.payload.id) {
          state.currentBooking = action.payload
        }
        state.error = null
      })
      .addCase(updateBooking.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Cancel booking
    builder
      .addCase(cancelBooking.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.isLoading = false
        state.bookings = state.bookings.filter(b => b.id !== action.meta.arg)
        if (state.currentBooking?.id === action.meta.arg) {
          state.currentBooking = null
        }
        state.error = null
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Track booking
    builder
      .addCase(trackBooking.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(trackBooking.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentBooking = action.payload
        state.error = null
      })
      .addCase(trackBooking.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

// Booking Async Thunks
export const fetchBookings = createAsyncThunk(
  'bookings/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const data = await api.getBookings(params)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createBooking = createAsyncThunk(
  'bookings/create',
  async (bookingData, { rejectWithValue }) => {
    try {
      console.log('Creating booking with data:', bookingData) // Debug log
      const data = await api.createBooking(bookingData)
      console.log('Booking created successfully:', data) // Debug log
      return data
    } catch (error) {
      console.error('Booking creation error:', error) // Debug log
      return rejectWithValue(error.message)
    }
  }
)

export const fetchBookingById = createAsyncThunk(
  'bookings/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await api.getBookingById(id)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updateBooking = createAsyncThunk(
  'bookings/update',
  async ({ id, bookingData }, { rejectWithValue }) => {
    try {
      const data = await api.updateBooking(id, bookingData)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const cancelBooking = createAsyncThunk(
  'bookings/cancel',
  async (id, { rejectWithValue }) => {
    try {
      const data = await api.cancelBooking(id)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const trackBooking = createAsyncThunk(
  'bookings/track',
  async (cnNumber, { rejectWithValue }) => {
    try {
      const data = await api.trackBooking(cnNumber)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const { clearError: clearBookingsError, setCurrentBooking, clearCurrentBooking } = bookingsSlice.actions

// Tracking Slice
const trackingSlice = createSlice({
  name: 'tracking',
  initialState: {
    trackingData: null,
    cnList: [],
    isLoading: false,
    isLoadingCns: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearTrackingData: (state) => {
      state.trackingData = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(trackShipment.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(trackShipment.fulfilled, (state, action) => {
        state.isLoading = false
        state.trackingData = action.payload
        state.error = null
      })
      .addCase(trackShipment.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
        state.trackingData = null
      })
    // Fetch user CNs
    builder
      .addCase(fetchUserCns.pending, (state) => {
        state.isLoadingCns = true
        state.error = null
      })
      .addCase(fetchUserCns.fulfilled, (state, action) => {
        state.isLoadingCns = false
        state.cnList = action.payload
        state.error = null
      })
      .addCase(fetchUserCns.rejected, (state, action) => {
        state.isLoadingCns = false
        state.error = action.error.message
      })
  },
})

// Pickup Slice
const pickupSlice = createSlice({
  name: 'pickups',
  initialState: {
    pickups: [],
    eligibleBookings: [],
    currentPickup: null,
    isLoading: false,
    error: null,
    success: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSuccess: (state) => {
      state.success = false
    },
    setCurrentPickup: (state, action) => {
      state.currentPickup = action.payload
    },
  },
  extraReducers: (builder) => {
    // Create pickup
    builder
      .addCase(createPickupRequest.pending, (state) => {
        state.isLoading = true
        state.error = null
        state.success = false
      })
      .addCase(createPickupRequest.fulfilled, (state, action) => {
        state.isLoading = false
        state.pickups.unshift(action.payload)
        state.success = true
        state.error = null
      })
      .addCase(createPickupRequest.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
        state.success = false
      })
    // Fetch all pickups (admin)
    builder
      .addCase(fetchAllPickups.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchAllPickups.fulfilled, (state, action) => {
        state.isLoading = false
        state.pickups = action.payload
        state.error = null
      })
      .addCase(fetchAllPickups.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Fetch my pickups
    builder
      .addCase(fetchMyPickups.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchMyPickups.fulfilled, (state, action) => {
        state.isLoading = false
        state.pickups = action.payload
        state.error = null
      })
      .addCase(fetchMyPickups.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Fetch eligible bookings
    builder
      .addCase(fetchEligibleBookings.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchEligibleBookings.fulfilled, (state, action) => {
        state.isLoading = false
        state.eligibleBookings = action.payload
        state.error = null
      })
      .addCase(fetchEligibleBookings.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Cancel pickup
    builder
      .addCase(cancelPickupRequest.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(cancelPickupRequest.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.pickups.findIndex(p => p.id === action.payload.id)
        if (index !== -1) {
          state.pickups[index] = action.payload
        }
        state.error = null
      })
      .addCase(cancelPickupRequest.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

// Tracking Async Thunks
export const trackShipment = createAsyncThunk(
  'tracking/trackShipment',
  async (cnNumber, { rejectWithValue }) => {
    try {
      const data = await api.trackShipment(cnNumber)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchUserCns = createAsyncThunk(
  'tracking/fetchUserCns',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getMyCns()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Pickup Async Thunks
export const createPickupRequest = createAsyncThunk(
  'pickups/create',
  async (pickupData, { rejectWithValue }) => {
    try {
      const data = await api.createPickupRequest(pickupData)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchAllPickups = createAsyncThunk(
  'pickups/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getAllPickups()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchMyPickups = createAsyncThunk(
  'pickups/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getMyPickups()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchEligibleBookings = createAsyncThunk(
  'pickups/fetchEligible',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getEligibleBookings()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const cancelPickupRequest = createAsyncThunk(
  'pickups/cancel',
  async (pickupId, { rejectWithValue }) => {
    try {
      const data = await api.cancelPickupRequest(pickupId)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const { clearError: clearTrackingError, clearTrackingData } = trackingSlice.actions
export const { clearError: clearPickupsError, clearSuccess: clearPickupsSuccess, setCurrentPickup } = pickupSlice.actions

// Customers Slice
const customersSlice = createSlice({
  name: 'customers',
  initialState: {
    customers: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch customers
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.isLoading = false
        state.customers = action.payload
        state.error = null
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    // Add customer
    builder
      .addCase(addCustomer.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addCustomer.fulfilled, (state, action) => {
        state.isLoading = false
        // Refresh customers list after adding
        state.error = null
      })
      .addCase(addCustomer.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  },
})

// Customer Async Thunks
export const fetchCustomers = createAsyncThunk(
  'customers/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getCustomers()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const addCustomer = createAsyncThunk(
  'customers/add',
  async (customerData, { rejectWithValue }) => {
    try {
      const data = await api.createCustomer(customerData)
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const { clearError: clearCustomersError } = customersSlice.actions

// Store Configuration
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    bookings: bookingsSlice.reducer,
    tracking: trackingSlice.reducer,
    pickups: pickupSlice.reducer,
    customers: customersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/setCredentials', 'auth/loadFromStorage'],
      },
    }),
})

export default store

