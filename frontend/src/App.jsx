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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label htmlFor="login-password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="register-name" className="block text-sm font-medium">
          Name
        </label>
        <input
          id="register-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label htmlFor="register-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="register-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      <div>
        <label htmlFor="register-password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="register-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded border px-3 py-2"
          required
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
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

  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{event.eventCode}</p>
      <h2 className="text-xl font-bold">{event.name}</h2>
      <dl className="mt-3 space-y-1 text-sm">
        <div>
          <dt className="inline font-medium">Venue: </dt>
          <dd className="inline">{event.venue}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Category: </dt>
          <dd className="inline">{event.category}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Date and time: </dt>
          <dd className="inline">
            {new Date(event.dateTime).toLocaleString()}
          </dd>
        </div>
        <div>
          <dt className="inline font-medium">Ticket price: </dt>
          <dd className="inline">${event.ticketPrice}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Available seats: </dt>
          <dd className="inline">
            {event.availableSeats}
            <span className="sr-only">{`Available seats: ${event.availableSeats}`}</span>
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Ticket quantity
          <input
            type="number"
            min="1"
            max={event.availableSeats}
            value={quantity}
            onChange={(changeEvent) => setQuantity(changeEvent.target.value)}
            disabled={disabled}
            className="mt-1 block w-24 rounded border px-3 py-2"
          />
        </label>
        <button
          type="button"
          onClick={handleBook}
          disabled={disabled}
          aria-label={`Book ${event.name}`}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {submitting ? 'Booking...' : 'Book'}
        </button>
      </div>
      <p className="mt-2 text-sm">Total price: ${event.ticketPrice * Number(quantity || 0)}</p>
      {soldOut && <p className="mt-2 text-sm text-red-600">Sold out.</p>}
      {alreadyStarted && <p className="mt-2 text-sm text-red-600">Event has started.</p>}
      {message && <p className="mt-2 text-sm text-green-600">{message}</p>}
      {bookingError && <p className="mt-2 text-sm text-red-600">{bookingError}</p>}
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
      <h1 className="mb-4 text-2xl font-bold">Events</h1>

      <form
        onSubmit={handleSearch}
        className="mb-6 grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-3"
      >
        <label className="text-sm">
          Name
          <input
            name="name"
            value={filters.name}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Venue
          <input
            name="venue"
            value={filters.venue}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Category
          <input
            name="category"
            value={filters.category}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Start date
          <input
            name="startDate"
            type="date"
            value={filters.startDate}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          End date
          <input
            name="endDate"
            type="date"
            value={filters.endDate}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Minimum price
          <input
            name="minPrice"
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Maximum price
          <input
            name="maxPrice"
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={updateFilter}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <div className="flex items-end gap-2 md:col-span-2">
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Search
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded border px-4 py-2"
          >
            Reset
          </button>
        </div>
      </form>

      {loading && <p className="text-slate-600">Loading events...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && events.length === 0 && (
        <p className="text-slate-600">No events found.</p>
      )}

      {!loading && !error && (
        <div className="grid gap-4 md:grid-cols-2">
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
      <h1 className="mb-4 text-2xl font-bold">My Bookings</h1>

      {loading && <p className="text-slate-600">Loading bookings...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="mb-4 text-green-700">{message}</p>}
      {!loading && !error && bookings.length === 0 && (
        <p className="text-slate-600">No bookings found.</p>
      )}

      {!loading && (
        <div className="grid gap-4 md:grid-cols-2">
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
                className="rounded-lg border bg-white p-4 shadow-sm"
              >
                <h2 className="text-xl font-bold">
                  {event ? event.name : 'Event unavailable'}
                </h2>
                <dl className="mt-3 space-y-1 text-sm">
                  <div>
                    <dt className="inline font-medium">Venue: </dt>
                    <dd className="inline">
                      {event && event.venue ? event.venue : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Date and time: </dt>
                    <dd className="inline">
                      {event && event.dateTime
                        ? new Date(event.dateTime).toLocaleString()
                        : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Ticket quantity: </dt>
                    <dd className="inline">{booking.ticketQuantity}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Total price: </dt>
                    <dd className="inline">${booking.totalPrice}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Booking date: </dt>
                    <dd className="inline">
                      {booking.createdAt
                        ? new Date(booking.createdAt).toLocaleString()
                        : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Status: </dt>
                    <dd className="inline">{booking.status}</dd>
                  </div>
                </dl>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(booking)}
                    disabled={cancellingId === bookingId}
                    aria-label={`Cancel ${event.name}`}
                    className="mt-4 rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                  >
                    {cancellingId === bookingId ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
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
      <h1 className="mb-4 text-2xl font-bold">Admin Event Management</h1>

      {loading && <p className="text-slate-600">Loading events...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="mb-4 text-green-700">{message}</p>}

      <form
        onSubmit={saveEvent}
        className="mb-6 grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-2"
      >
        <label className="text-sm">
          Event code
          <input name="eventCode" value={form.eventCode} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Name
          <input name="name" value={form.name} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Venue
          <input name="venue" value={form.venue} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Category
          <input name="category" value={form.category} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Date and time
          <input name="dateTime" type="datetime-local" value={form.dateTime} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Ticket price
          <input name="ticketPrice" type="number" min="0" value={form.ticketPrice} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required />
        </label>
        <label className="text-sm">
          Available seats
          <input name="availableSeats" type="number" min="0" value={form.availableSeats} onChange={updateForm} className="mt-1 w-full rounded border px-3 py-2" required disabled={Boolean(editingId)} />
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white">
            {editingId ? 'Save changes' : 'Create event'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="rounded border px-4 py-2">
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
            <article key={eventId} className="rounded-lg border bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">{event.eventCode}</p>
              <h2 className="text-xl font-bold">{event.name}</h2>
              <p className="text-sm">Available seats: {event.availableSeats}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startEditing(event)}
                  aria-label={`Edit ${event.name}`}
                  className="rounded border px-3 py-2"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteEvent(event)}
                  aria-label={`Delete ${event.name}`}
                  className="rounded border border-red-600 px-3 py-2 text-red-600"
                >
                  Delete
                </button>
              </div>
              <div className="mt-3 flex items-end gap-2">
                <label className="text-sm">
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
                    className="mt-1 block w-24 rounded border px-3 py-2"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => addSeats(event)}
                  className="rounded bg-blue-600 px-3 py-2 text-white"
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
      <main className="min-h-screen bg-slate-100 px-4 py-12">
        <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow">
          <h1 className="mb-6 text-center text-2xl font-bold">
            Event Ticket Booking System
          </h1>
          {message && (
            <p className="mb-4 rounded bg-green-100 px-3 py-2 text-sm text-green-700">
              {message}
            </p>
          )}
          <div className="mb-6 flex gap-2">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="flex-1 rounded border px-3 py-2"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className="flex-1 rounded border px-3 py-2"
            >
              Register
            </button>
          </div>
          {authMode === 'login' ? (
            <Login onLogin={handleLogin} />
          ) : (
            <Register onRegistered={handleRegistered} />
          )}
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="flex flex-wrap items-center gap-4 bg-slate-900 px-4 py-3 text-white">
        <button type="button" onClick={() => setPage('events')}>
          Events
        </button>
        <button type="button" onClick={() => setPage('bookings')}>
          My Bookings
        </button>
        {user.role === 'admin' && (
          <button type="button" onClick={() => setPage('admin')}>
            Admin
          </button>
        )}
        <button type="button" onClick={handleLogout} className="ml-auto">
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-4xl p-6">
        <p className="mb-4 font-medium">Welcome, {user.name}</p>
        {page === 'events' && <Events token={token} socket={socket} />}
        {page === 'bookings' && <MyBookings token={token} />}
        {page === 'admin' && user.role === 'admin' && (
          <Admin token={token} socket={socket} />
        )}
      </main>
    </div>
  )
}

export default App
