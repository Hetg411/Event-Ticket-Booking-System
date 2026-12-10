import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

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
