import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const socketMocks = vi.hoisted(() => ({
  io: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  disconnect: vi.fn(),
}))

vi.mock('socket.io-client', () => ({
  io: socketMocks.io,
}))

describe('Phase 11 authentication forms', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  test('successful login submits credentials and updates authenticated state', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Login successful',
        token: 'test-token',
        user: {
          id: 'user-id',
          name: 'Test User',
          email: 'test@example.com',
          role: 'user',
        },
      }),
    })

    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'password123',
          }),
        })
      )
    })

    expect(await screen.findByText('Welcome, Test User')).toBeInTheDocument()
  })

  test('successful registration submits details and shows success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        message: 'Registration successful',
        user: {
          id: 'user-id',
          name: 'New User',
          email: 'new@example.com',
          role: 'user',
        },
      }),
    })

    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'New User' },
    })
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'new@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/register',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            name: 'New User',
            email: 'new@example.com',
            password: 'password123',
          }),
        })
      )
    })

    expect(await screen.findByText(/registration successful/i)).toBeInTheDocument()
  })
})

describe('Phase 13 ticket booking', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  test('valid ticket quantity submits the authenticated booking request', async () => {
    localStorage.setItem('token', 'test-token')
    localStorage.setItem('user', JSON.stringify({
      id: 'user-id',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
    }))

    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          events: [{
            id: 'event-id',
            eventCode: 'EVT-001',
            name: 'Test Event',
            venue: 'Test Venue',
            category: 'Test',
            dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            ticketPrice: 500,
            availableSeats: 10,
          }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          booking: {
            ticketQuantity: 2,
            totalPrice: 1000,
            status: 'confirmed',
          },
          seatsAvailable: 8,
        }),
      })

    render(<App />)

    const quantityInput = await screen.findByLabelText('Ticket quantity')
    fireEvent.change(quantityInput, {
      target: { value: '2' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Book Test Event' }))

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/events/event-id/book',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
          body: JSON.stringify({ ticketQuantity: 2 }),
        })
      )
    })
  })

  describe('Phase 16 real-time seat availability', () => {
    afterEach(() => {
      cleanup()
      vi.restoreAllMocks()
      localStorage.clear()
    })

    test('seat update changes the displayed availability without refreshing', async () => {
      let seatUpdateListener
      socketMocks.on.mockImplementation((eventName, listener) => {
        if (eventName === 'event:seats-updated') {
          seatUpdateListener = listener
        }
      })
      socketMocks.io.mockReturnValue({
        on: socketMocks.on,
        off: socketMocks.off,
        disconnect: socketMocks.disconnect,
      })

      localStorage.setItem('token', 'test-token')
      localStorage.setItem('user', JSON.stringify({
        id: 'user-id',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }))

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          events: [{
            id: 'event-id',
            eventCode: 'EVT-001',
            name: 'Test Event',
            venue: 'Test Venue',
            category: 'Test',
            dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            ticketPrice: 500,
            availableSeats: 10,
          }],
        }),
      })

      render(<App />)

      expect(await screen.findByText('10')).toBeInTheDocument()

      expect(socketMocks.io).toHaveBeenCalled()
      expect(seatUpdateListener).toBeDefined()
      seatUpdateListener({
        eventId: 'event-id',
        seatsAvailable: 7,
      })

      expect(await screen.findByText('Available seats: 7')).toBeInTheDocument()
    })
  })

  describe('Phase 15 admin event management', () => {
    afterEach(() => {
      cleanup()
      vi.restoreAllMocks()
      localStorage.clear()
    })

    test('administrator sees event management controls while normal user does not', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          events: [{
            id: 'event-id',
            eventCode: 'EVT-ADMIN',
            name: 'Admin Event',
            venue: 'Admin Venue',
            category: 'Test',
            dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            ticketPrice: 500,
            availableSeats: 10,
          }],
        }),
      })

      localStorage.setItem('token', 'admin-token')
      localStorage.setItem('user', JSON.stringify({
        id: 'admin-id',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      }))

      render(<App />)
      fireEvent.click(await screen.findByRole('button', { name: 'Admin' }))

      expect(await screen.findByRole('button', { name: 'Create event' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Edit Admin Event' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Delete Admin Event' })).toBeInTheDocument()
      expect(screen.getByLabelText('Seats to add for Admin Event')).toBeInTheDocument()

      cleanup()

      localStorage.setItem('token', 'user-token')
      localStorage.setItem('user', JSON.stringify({
        id: 'user-id',
        name: 'Normal User',
        email: 'user@example.com',
        role: 'user',
      }))

      render(<App />)

      expect(screen.queryByRole('button', { name: 'Admin' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Create event' })).not.toBeInTheDocument()
    })
  })

  describe('Phase 14 booking cancellation', () => {
    afterEach(() => {
      cleanup()
      vi.restoreAllMocks()
      localStorage.clear()
    })

    test('shows Cancel only for confirmed upcoming bookings', async () => {
      localStorage.setItem('token', 'test-token')
      localStorage.setItem('user', JSON.stringify({
        id: 'user-id',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }))

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          bookings: [
            {
              id: 'upcoming-confirmed',
              status: 'confirmed',
              ticketQuantity: 2,
              totalPrice: 1000,
              event: {
                id: 'upcoming-event',
                name: 'Upcoming Event',
                dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              },
            },
            {
              id: 'cancelled',
              status: 'cancelled',
              ticketQuantity: 1,
              totalPrice: 500,
              event: {
                id: 'cancelled-event',
                name: 'Cancelled Event',
                dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              },
            },
            {
              id: 'started-confirmed',
              status: 'confirmed',
              ticketQuantity: 1,
              totalPrice: 500,
              event: {
                id: 'started-event',
                name: 'Started Event',
                dateTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
              },
            },
          ],
        }),
      })

      render(<App />)
      fireEvent.click(screen.getByRole('button', { name: 'My Bookings' }))

      await screen.findByText('Upcoming Event')

      expect(screen.getByRole('button', { name: 'Cancel Upcoming Event' })).toBeEnabled()
      expect(screen.queryByRole('button', { name: 'Cancel Cancelled Event' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Cancel Started Event' })).not.toBeInTheDocument()
    })
  })

  test.each([
    {
      name: 'sold-out event',
      availableSeats: 0,
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      name: 'started event',
      availableSeats: 10,
      dateTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
  ])('Book button is disabled for $name', async (eventData) => {
    localStorage.setItem('token', 'test-token')
    localStorage.setItem('user', JSON.stringify({
      id: 'user-id',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
    }))

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        events: [{
          id: 'event-id',
          eventCode: 'EVT-002',
          name: 'Unavailable Event',
          venue: 'Test Venue',
          category: 'Test',
          dateTime: eventData.dateTime,
          ticketPrice: 500,
          availableSeats: eventData.availableSeats,
        }],
      }),
    })

    render(<App />)

    const bookButton = await screen.findByRole('button', {
      name: 'Book Unavailable Event',
    })
    expect(bookButton).toBeDisabled()
  })
})
