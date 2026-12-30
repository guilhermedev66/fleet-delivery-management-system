import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as authApi from '../../lib/api/auth'
import { useAuthStore } from './authStore'
import { useInitAuth, useLogout } from './hooks'

describe('useLogout', () => {
  it('clears the React Query cache so a different user never sees stale data', async () => {
    vi.spyOn(authApi, 'logout').mockResolvedValue(undefined)
    useAuthStore.setState({
      status: 'authenticated',
      accessToken: 'token',
      accessTokenExpiresAt: null,
      user: { id: 'user-1', email: 'a@example.com', fullName: 'A', role: 'Dispatcher' },
    })

    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    })
    queryClient.setQueryData(['shipments'], [{ id: 'shipment-1' }])

    function wrapper({ children }: { children: ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>{children}</MemoryRouter>
        </QueryClientProvider>
      )
    }

    const { result } = renderHook(() => useLogout(), { wrapper })
    result.current.mutate()

    await waitFor(() => expect(result.current.isSuccess || result.current.isError).toBe(true))

    expect(queryClient.getQueryData(['shipments'])).toBeUndefined()
    expect(useAuthStore.getState().status).toBe('unauthenticated')
  })
})

describe('useInitAuth', () => {
  const user = { id: 'user-1', email: 'a@example.com', fullName: 'A', role: 'Dispatcher' as const }

  it('does not run a silent refresh when a login already established the session', async () => {
    // Regression: after a successful login the protected route mounted and
    // blindly POSTed /refresh. With the refresh cookie not attached (cross-site
    // deployment) that returned 401, wiped the fresh session and bounced the
    // user straight back to /login.
    const refreshSpy = vi.spyOn(authApi, 'refresh').mockRejectedValue(new Error('401'))
    useAuthStore.setState({
      status: 'authenticated',
      accessToken: 'fresh-token',
      accessTokenExpiresAt: '2030-01-01T00:00:00Z',
      user,
    })

    const { result } = renderHook(() => useInitAuth())

    await Promise.resolve()
    expect(refreshSpy).not.toHaveBeenCalled()
    expect(result.current).toBe('authenticated')
    expect(useAuthStore.getState().accessToken).toBe('fresh-token')
    refreshSpy.mockRestore()
  })

  it('restores the session from the refresh cookie on a cold load', async () => {
    vi.spyOn(authApi, 'refresh').mockResolvedValue({
      accessToken: 'restored',
      accessTokenExpiresAt: '2030-01-01T00:00:00Z',
    })
    vi.spyOn(authApi, 'getMe').mockResolvedValue(user)
    useAuthStore.setState({
      status: 'idle',
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
    })

    renderHook(() => useInitAuth())

    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'))
    expect(useAuthStore.getState().accessToken).toBe('restored')
  })

  it('ends unauthenticated when there is no refresh cookie', async () => {
    vi.spyOn(authApi, 'refresh').mockRejectedValue(new Error('401'))
    useAuthStore.setState({
      status: 'idle',
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
    })

    renderHook(() => useInitAuth())

    await waitFor(() => expect(useAuthStore.getState().status).toBe('unauthenticated'))
  })
})
