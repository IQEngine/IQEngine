import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider, onlineManager, useMutation, useQuery } from '@tanstack/react-query';
import { createQueryClient } from '@/api/query-client';
import { CLIENT_TYPE_BLOB } from '@/api/Models';

describe('createQueryClient offline support', () => {
  afterEach(() => {
    onlineManager.setOnline(true);
  });

  test('executes queries without pausing when browser reports offline', async () => {
    onlineManager.setOnline(false);
    const queryClient = createQueryClient();
    const queryFn = vi.fn().mockResolvedValue('offline-ok');
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useQuery(['offline-test'], queryFn), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(queryFn).toHaveBeenCalledTimes(1);
    expect(result.current.data).toBe('offline-ok');
    expect(result.current.fetchStatus).not.toBe('paused');
  });

  test('executes mutations without pausing when browser reports offline', async () => {
    onlineManager.setOnline(false);
    const queryClient = createQueryClient();
    const mutationFn = vi.fn().mockResolvedValue('mutated-offline');
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMutation(mutationFn), { wrapper });

    let response: string | undefined;
    await act(async () => {
      response = await result.current.mutateAsync();
    });

    expect(mutationFn).toHaveBeenCalledTimes(1);
    expect(response).toBe('mutated-offline');
    expect(result.current.isPaused).toBe(false);
  });

  test('refetches stale queries when browser reconnects', async () => {
    const queryClient = createQueryClient();
    const queryFn = vi.fn().mockResolvedValueOnce('initial').mockResolvedValueOnce('reconnected');
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useQuery(['reconnect-test'], queryFn), { wrapper });

    await waitFor(() => {
      expect(result.current.data).toBe('initial');
    });
    expect(queryFn).toHaveBeenCalledTimes(1);

    act(() => {
      onlineManager.setOnline(false);
      onlineManager.setOnline(true);
    });

    await waitFor(() => {
      expect(result.current.data).toBe('reconnected');
    });
    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  test('preserves default query options and per-key query defaults', () => {
    const queryClient = createQueryClient();

    expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false);
    expect(queryClient.getDefaultOptions().queries?.networkMode).toBe('always');
    expect(queryClient.getDefaultOptions().queries?.refetchOnReconnect).toBe(true);
    expect(queryClient.getDefaultOptions().mutations?.networkMode).toBe('always');
    expect(queryClient.getQueryDefaults(['config'])?.staleTime).toBe(1000 * 60 * 60 * 24);
    expect(queryClient.getQueryDefaults(['datasource', CLIENT_TYPE_BLOB])?.staleTime).toBe(1000 * 60);
    expect(queryClient.getQueryDefaults(['plugins'])?.staleTime).toBe(1000 * 60 * 5);
    expect(queryClient.getQueryDefaults(['rawiqdata'])?.staleTime).toBe(Infinity);
    expect(queryClient.getQueryDefaults(['iqData'])?.staleTime).toBe(5);
    expect(queryClient.getQueryDefaults(['iqData'])?.cacheTime).toBe(10);
    expect(queryClient.getQueryDefaults(['user-settings'])?.staleTime).toBe(Infinity);
    expect(queryClient.getQueryDefaults(['smart-query'])?.staleTime).toBe(1000 * 60 * 60 * 24);
  });
});
