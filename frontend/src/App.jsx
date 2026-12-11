import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      onLogin(data.token, data.user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="form-input mt-2 px-4 py-3"
          required
        />
      </div>
      <div>
        <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          className="form-input mt-2 px-4 py-3"
          required
        />
      </div>
      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="primary-button w-full"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}

function Register({ onRegistered }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      onRegistered(data.message)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="register-name" className="block text-sm font-semibold text-slate-700">
          Name
        </label>
        <input
          id="register-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your full name"
          className="form-input mt-2 px-4 py-3"
          required
        />
      </div>
      <div>
        <label htmlFor="register-email" className="block text-sm font-semibold text-slate-700">
          Email
        </label>
        <input
          id="register-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="form-input mt-2 px-4 py-3"
          required
        />
      </div>
      <div>
        <label htmlFor="register-password" className="block text-sm font-semibold text-slate-700">
          Password
        </label>
        <input
          id="register-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Create a password"
          className="form-input mt-2 px-4 py-3"
          required
        />
      </div>
      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="primary-button w-full"
      >
        {loading ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  )
}

function EventCard({ event, onBook }) {
  const [quantity, setQuantity] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [bookingError, setBookingError] = useState('')

  const eventId = event.id || event._id
  const alreadyStarted = new Date(event.dateTime).getTime() <= Date.now()
  const soldOut = event.availableSeats === 0
  const limited = event.availableSeats > 0 && event.availableSeats <= 10
  const disabled = soldOut || alreadyStarted || submitting

  async function handleBook() {
    setMessage('')
    setBookingError('')

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > event.availableSeats
    ) {
      setBookingError('Enter a positive whole number that does not exceed available seats.')
      return
    }

    setSubmitting(true)
    try {
      await onBook(eventId, Number(quantity))
      setMessage('Booking successful.')
    } catch (requestError) {
      setBookingError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  let seatStyle = 'status-available'
  let seatLabel = 'Available'
  if (alreadyStarted) {
    seatStyle = 'status-started'
    seatLabel = 'Event Started'
  } else if (limited) {
    seatStyle = 'status-limited'
    seatLabel = 'Limited'
  } else if (soldOut) {
    seatStyle = 'status-sold-out'
    seatLabel = 'Sold out'
  }
  let bookLabel = 'Book Ticket'
  if (submitting) {
    bookLabel = 'Booking...'
  } else if (soldOut) {
    bookLabel = 'Sold out'
  } else if (alreadyStarted) {
    bookLabel = 'Event started'
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:border-brand-100 hover:shadow-float">
      <div className="h-1.5 bg-gradient-to-r from-brand-600 via-indigo-500 to-violet-500" />
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
            {event.category}
          </span>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${seatStyle}`}>
            {seatLabel}
          </span>
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">{event.eventCode}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{event.name}</h2>

        <dl className="mt-5 grid gap-3 text-sm text-slate-600">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-hidden="true">V</span>
            <div><dt className="text-xs font-medium text-slate-600">Venue</dt><dd className="font-semibold text-slate-800">{event.venue}</dd></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-hidden="true">D</span>
            <div><dt className="text-xs font-medium text-slate-600">Date and time</dt><dd className="font-semibold text-slate-800">{new Date(event.dateTime).toLocaleString()}</dd></div>
          </div>
        </dl>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Ticket price</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">${event.ticketPrice}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Seats</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {event.availableSeats}
              <span className="sr-only">{`Available seats: ${event.availableSeats}`}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="flex-1 text-sm font-semibold text-slate-700 sm:max-w-[140px]">
            Ticket quantity
            <input
              type="number"
              min="1"
              max={event.availableSeats}
              value={quantity}
              onChange={(changeEvent) => setQuantity(changeEvent.target.value)}
              disabled={disabled}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-900 focus:border-brand-500"
            />
          </label>
          <button
            type="button"
            onClick={handleBook}
            disabled={disabled}
            aria-label={`Book ${event.name}`}
            className="primary-button flex-1 sm:flex-none"
          >
            {bookLabel}
          </button>
        </div>
        <p className="mt-3 text-sm font-medium text-slate-500">Total price: <span className="text-slate-900">${event.ticketPrice * Number(quantity || 0)}</span></p>
        {soldOut && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">Sold out.</p>}
        {alreadyStarted && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">Event has started.</p>}
        {message && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">{message}</p>}
        {bookingError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{bookingError}</p>}
      </div>
    </article>
  )
}

function Events({ token, socket }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  })

  async function bookEvent(eventId, quantity) {
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/events/${eventId}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ticketQuantity: quantity }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to book tickets')
      }

      await fetchEvents({})
      return data
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    }
  }

  async function fetchEvents(searchFilters) {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, value)
        }
      })

      let url = `${API_URL}/api/events`
      if (params.toString()) {
        url = `${API_URL}/api/events/search?${params.toString()}`
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load events')
      }

      setEvents(data.events || [])
    } catch (requestError) {
      setError(requestError.message)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents({})
  }, [token])

  useEffect(() => {
    if (!socket) {
      return
    }

    function handleSeatUpdate(update) {
      setEvents((currentEvents) => {
        return currentEvents.map((event) => {
          if (String(event.id || event._id) !== String(update.eventId)) {
            return event
          }
          return {
            ...event,
            availableSeats: update.seatsAvailable,
          }
        })
      })
    }

    function handleReconnect() {
      fetchEvents({})
    }

    socket.on('event:seats-updated', handleSeatUpdate)
    socket.on('connect', handleReconnect)

    return () => {
      socket.off('event:seats-updated', handleSeatUpdate)
      socket.off('connect', handleReconnect)
    }
  }, [socket, token])

  function updateFilter(event) {
    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
    })
  }

  function handleSearch(event) {
    event.preventDefault()
    fetchEvents(filters)
  }

  function resetFilters() {
    const emptyFilters = {
      name: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
    }
    setFilters(emptyFilters)
    fetchEvents(emptyFilters)
  }

  return (
    <section>
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-float sm:px-10 sm:py-12">
        <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full border border-white/10 bg-white/5" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-blue-200">Events worth showing up for</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Discover Your Next Experience</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">
            Find live events, reserve your seats, and keep every booking organized in one place.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="mb-8 mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Explore</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Search events</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">Name
            <input name="name" value={filters.name} onChange={updateFilter} placeholder="Concert, workshop..." className="form-input mt-2" />
          </label>
          <label className="text-sm font-semibold text-slate-700">Venue
            <input name="venue" value={filters.venue} onChange={updateFilter} placeholder="Venue name" className="form-input mt-2" />
          </label>
          <label className="text-sm font-semibold text-slate-700">Category
            <input name="category" value={filters.category} onChange={updateFilter} placeholder="Music, Sports..." className="form-input mt-2" />
          </label>
          <label className="text-sm font-semibold text-slate-700">Start date
            <input name="startDate" type="date" value={filters.startDate} onChange={updateFilter} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" />
          </label>
          <label className="text-sm font-semibold text-slate-700">End date
            <input name="endDate" type="date" value={filters.endDate} onChange={updateFilter} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold text-slate-700">Minimum price
              <input name="minPrice" type="number" min="0" value={filters.minPrice} onChange={updateFilter} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" />
            </label>
            <label className="text-sm font-semibold text-slate-700">Maximum price
              <input name="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={updateFilter} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" />
            </label>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="primary-button px-5 py-2.5">Search</button>
          <button type="button" onClick={resetFilters} className="secondary-button px-5 py-2.5">Reset</button>
        </div>
      </form>

      {loading && <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 shadow-card">Loading events...</p>}
      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-5 py-4 font-medium text-red-700">{error}</p>}
      {!loading && !error && events.length === 0 && (
        <p className="text-slate-600">No events found.</p>
      )}

      {!loading && !error && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id || event._id}
              event={event}
              onBook={bookEvent}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function MyBookings({ token }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancellingId, setCancellingId] = useState('')

  async function fetchBookings() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load bookings')
      }

      setBookings(data.bookings || [])
    } catch (requestError) {
      setError(requestError.message)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [token])

  async function cancelBooking(booking) {
    const eventName = booking.event ? booking.event.name : 'this booking'
    if (!window.confirm(`Cancel ${eventName}?`)) {
      return
    }

    setCancellingId(booking.id || booking._id)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/${booking.id || booking._id}/cancel`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to cancel booking')
      }

      setMessage(data.message || 'Booking cancelled successfully')
      await fetchBookings()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCancellingId('')
    }
  }

  return (
    <section>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Your tickets</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Bookings</h1>
        </div>
        {!loading && <p className="text-sm font-medium text-slate-500">{bookings.length} booking{bookings.length === 1 ? '' : 's'}</p>}
      </div>

      {loading && <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 shadow-card">Loading bookings...</p>}
      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-5 py-4 font-medium text-red-700">{error}</p>}
      {message && <p className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-4 font-medium text-emerald-700">{message}</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="text-slate-600">No bookings found.</p>
      )}

      {!loading && (
        <div className="grid gap-5 md:grid-cols-2">
          {bookings.map((booking) => {
            const bookingId = booking.id || booking._id
            const event = booking.event
            const eventDate = event ? new Date(event.dateTime).getTime() : 0
            const canCancel =
              booking.status === 'confirmed' &&
              event &&
              eventDate > Date.now()

            return (
              <article
                key={bookingId}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-float"
              >
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">Event booking</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">{event ? event.name : 'Event unavailable'}</h2>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                    booking.status === 'confirmed'
                      ? 'border border-emerald-100 bg-emerald-50 text-emerald-700'
                      : 'border border-slate-200 bg-slate-100 text-slate-600'
                  }`}>
                    {booking.status}
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <dl className="grid gap-3 text-sm">
                    <div className="flex justify-between gap-4"><dt className="font-medium text-slate-500">Venue</dt><dd className="text-right font-semibold text-slate-800">{event && event.venue ? event.venue : 'Unavailable'}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="font-medium text-slate-500">Date and time</dt><dd className="text-right font-semibold text-slate-800">{event && event.dateTime ? new Date(event.dateTime).toLocaleString() : 'Unavailable'}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="font-medium text-slate-500">Ticket quantity</dt><dd className="font-bold text-slate-900">{booking.ticketQuantity}</dd></div>
                    <div className="flex justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3"><dt className="font-medium text-slate-500">Total price</dt><dd className="text-lg font-bold text-slate-900">${booking.totalPrice}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="font-medium text-slate-500">Booking date</dt><dd className="text-right font-semibold text-slate-800">{booking.createdAt ? new Date(booking.createdAt).toLocaleString() : 'Unavailable'}</dd></div>
                  </dl>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking)}
                      disabled={cancellingId === bookingId}
                      aria-label={`Cancel ${event.name}`}
                      className="danger-button mt-5 w-full"
                    >
                      {cancellingId === bookingId ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

function Admin({ token, socket }) {
  const emptyForm = {
    eventCode: '',
    name: '',
    venue: '',
    category: '',
    dateTime: '',
    ticketPrice: '',
    availableSeats: '',
  }
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [seatAmounts, setSeatAmounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchEvents() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/events`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load events')
      }

      setEvents(data.events || [])
    } catch (requestError) {
      setError(requestError.message)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [token])

  useEffect(() => {
    if (!socket) {
      return
    }

    function handleSeatUpdate(update) {
      setEvents((currentEvents) => {
        return currentEvents.map((event) => {
          if (String(event.id || event._id) !== String(update.eventId)) {
            return event
          }
          return {
            ...event,
            availableSeats: update.seatsAvailable,
          }
        })
      })
    }

    function handleReconnect() {
      fetchEvents()
    }

    socket.on('event:seats-updated', handleSeatUpdate)
    socket.on('connect', handleReconnect)

    return () => {
      socket.off('event:seats-updated', handleSeatUpdate)
      socket.off('connect', handleReconnect)
    }
  }, [socket, token])

  function updateForm(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId('')
  }

  async function saveEvent(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    const body = {
      eventCode: form.eventCode,
      name: form.name,
      venue: form.venue,
      category: form.category,
      dateTime: form.dateTime,
      ticketPrice: Number(form.ticketPrice),
      availableSeats: Number(form.availableSeats),
    }

    try {
      const url = editingId
        ? `${API_URL}/api/events/${editingId}`
        : `${API_URL}/api/events`
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save event')
      }

      setMessage(editingId ? 'Event updated successfully.' : 'Event created successfully.')
      resetForm()
      await fetchEvents()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function startEditing(event) {
    const date = new Date(event.dateTime)
    const dateTime = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16)

    setEditingId(event.id || event._id)
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime,
      ticketPrice: String(event.ticketPrice),
      availableSeats: String(event.availableSeats),
    })
  }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete ${event.name}?`)) {
      return
    }

    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/api/events/${event.id || event._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete event')
      }

      setMessage(data.message || 'Event deleted successfully.')
      await fetchEvents()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function addSeats(event) {
    const eventId = event.id || event._id
    const seatsToAdd = Number(seatAmounts[eventId])

    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
      setError('Seats to add must be a positive whole number.')
      return
    }

    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/api/events/${eventId}/add-seats`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ seatsToAdd }),
        }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add seats')
      }

      setMessage(`Seats updated. Available seats: ${data.seatsAvailable}.`)
      setSeatAmounts({
        ...seatAmounts,
        [eventId]: '',
      })
      await fetchEvents()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Administration</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Admin Event Management</h1>
        <p className="mt-2 text-sm text-slate-500">Create events, manage availability, and keep the schedule up to date.</p>
      </div>

      {loading && <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-600 shadow-card">Loading events...</p>}
      {error && <p className="mb-5 rounded-xl border border-red-100 bg-red-50 px-5 py-4 font-medium text-red-700">{error}</p>}
      {message && <p className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-4 font-medium text-emerald-700">{message}</p>}

      <form
        onSubmit={saveEvent}
        className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card md:grid-cols-2 sm:p-6"
      >
        <div className="md:col-span-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">{editingId ? 'Edit mode' : 'New event'}</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{editingId ? 'Update event details' : 'Create an event'}</h2>
        </div>
        <label className="text-sm font-semibold text-slate-700">
          Event code
          <input name="eventCode" value={form.eventCode} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Name
          <input name="name" value={form.name} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Venue
          <input name="venue" value={form.venue} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Category
          <input name="category" value={form.category} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Date and time
          <input name="dateTime" type="datetime-local" value={form.dateTime} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Ticket price
          <input name="ticketPrice" type="number" min="0" value={form.ticketPrice} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white" required />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Available seats
          <input name="availableSeats" type="number" min="0" value={form.availableSeats} onChange={updateForm} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 disabled:cursor-not-allowed disabled:bg-slate-100" required disabled={Boolean(editingId)} />
        </label>
        <div className="flex flex-wrap items-end gap-3">
          <button type="submit" className="primary-button">
            {editingId ? 'Save changes' : 'Create event'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="secondary-button">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {!loading && events.length === 0 && (
        <p className="text-slate-600">No events found.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((event) => {
          const eventId = event.id || event._id
          return (
            <article key={eventId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-float">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">{event.eventCode}</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{event.name}</h2>
                </div>
                <span className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">{event.category}</span>
              </div>
              <div className="mt-4 flex items-end justify-between rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-sm font-medium text-slate-500">Available seats</p>
                <p className="text-xl font-bold text-slate-900">{event.availableSeats}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startEditing(event)}
                  aria-label={`Edit ${event.name}`}
                  className="secondary-button px-4 py-2.5"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteEvent(event)}
                  aria-label={`Delete ${event.name}`}
                  className="danger-button px-4 py-2.5"
                >
                  Delete
                </button>
              </div>
              <div className="mt-4 flex items-end gap-2 border-t border-slate-100 pt-4">
                <label className="flex-1 text-sm font-semibold text-slate-700">
                  Seats to add
                  <input
                    type="number"
                    min="1"
                    value={seatAmounts[eventId] || ''}
                    onChange={(changeEvent) => setSeatAmounts({
                      ...seatAmounts,
                      [eventId]: changeEvent.target.value,
                    })}
                    aria-label={`Seats to add for ${event.name}`}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus:border-brand-500 focus:bg-white"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => addSeats(event)}
                  className="primary-button px-4 py-2.5"
                >
                  Add Seats
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function App() {
  const [token, setToken] = useState('')
  const [user, setUser] = useState(null)
  const [socket, setSocket] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [page, setPage] = useState('events')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    const socketUrl = API_URL
    const socketClient = io(socketUrl, {
      auth: {
        token,
      },
      transports: ['websocket'],
    })

    if (!socketClient) {
      return
    }

    setSocket(socketClient)

    return () => {
      if (typeof socketClient.disconnect === 'function') {
        socketClient.disconnect()
      }
      setSocket(null)
    }
  }, [token])

  function handleLogin(nextToken, nextUser) {
    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }

  function handleLogout() {
    if (socket) {
      socket.disconnect()
    }
    setSocket(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken('')
    setUser(null)
    setPage('events')
  }

  function handleRegistered(successMessage) {
    setMessage(successMessage)
    setAuthMode('login')
  }

  if (!token || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white bg-white shadow-float lg:grid-cols-[0.95fr_1.05fr]">
          <section className="relative hidden overflow-hidden bg-brand-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full border border-blue-300/30 bg-white/5" />
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-black text-brand-700">ET</div>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-blue-300">Event Ticket Booking</p>
              <h1 className="mt-4 text-4xl font-bold leading-tight">Be where the memorable moments happen.</h1>
              <p className="mt-5 max-w-sm leading-7 text-blue-100">Discover upcoming events and manage every ticket with a simple, secure booking experience.</p>
            </div>
            <p className="text-sm text-blue-200">Live availability • Secure booking • Easy cancellations</p>
          </section>
          <section className="p-6 sm:p-10">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Event Ticket Booking</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {authMode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {authMode === 'login'
                  ? 'Sign in to discover events and manage your bookings.'
                  : 'Join to start discovering events and reserving tickets.'}
              </p>
            </div>
            {message && (
              <p className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                {message}
              </p>
            )}
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold ${authMode === 'login' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold ${authMode === 'register' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Register
              </button>
            </div>
            {authMode === 'login' ? (
              <Login onLogin={handleLogin} />
            ) : (
              <Register onRegistered={handleRegistered} />
            )}
          </section>
        </div>
      </main>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setPage('events')} className="mr-auto flex items-center gap-3" aria-label="Event Ticket Booking home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-800 bg-indigo-700 text-sm font-black text-white shadow-md shadow-indigo-900/20">ET</span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-extrabold text-slate-900">Event Ticket</span>
              <span className="block text-xs font-medium text-slate-500">Booking System</span>
            </span>
          </button>
          <div className="order-3 flex w-full gap-1 border-t border-slate-100 pt-2 sm:order-none sm:w-auto sm:border-0 sm:pt-0">
            <button type="button" onClick={() => setPage('events')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold sm:flex-none ${page === 'events' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
              Events
            </button>
            <button type="button" onClick={() => setPage('bookings')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold sm:flex-none ${page === 'bookings' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
              My Bookings
            </button>
            {user.role === 'admin' && (
              <button type="button" onClick={() => setPage('admin')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold sm:flex-none ${page === 'admin' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
                Admin
              </button>
            )}
          </div>
          <div className="ml-1 flex items-center gap-2 sm:ml-4">
            <div className="hidden rounded-full bg-slate-100 px-3 py-2 text-right md:block">
              <p className="text-xs font-bold text-slate-800">Welcome, {user.name}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-600">{user.role}</p>
            </div>
            <button type="button" onClick={handleLogout} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50">
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {page === 'events' && <Events token={token} socket={socket} />}
        {page === 'bookings' && <MyBookings token={token} />}
        {page === 'admin' && user.role === 'admin' && (
          <Admin token={token} socket={socket} />
        )}
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-brand-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1fr_auto_auto] lg:px-8">
          <div>
            <p className="font-bold text-white">Event Ticket Booking</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">A streamlined platform for discovering events, reserving tickets, and managing your bookings.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Navigation</p>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <button type="button" onClick={() => setPage('events')} className="text-left hover:text-white">Events</button>
              <button type="button" onClick={() => setPage('bookings')} className="text-left hover:text-white">My bookings</button>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Account</p>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              {user.role === 'admin' && <button type="button" onClick={() => setPage('admin')} className="text-left hover:text-white">Admin dashboard</button>}
              <button type="button" onClick={handleLogout} className="text-left hover:text-white">Sign out</button>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-300 sm:px-6">© {new Date().getFullYear()} Event Ticket Booking System. All rights reserved.</div>
      </footer>
    </div>
  )
}

export default App
