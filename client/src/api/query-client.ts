import { QueryClient } from '@tanstack/react-query';
import { CLIENT_TYPE_BLOB } from '@/api/Models';

export function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        networkMode: 'always',
        refetchOnReconnect: true,
      },
      mutations: {
        networkMode: 'always',
      },
    },
  });

  queryClient.setQueryDefaults(['config'], { staleTime: 1000 * 60 * 60 * 24 });
  queryClient.setQueryDefaults(['datasource', CLIENT_TYPE_BLOB], { staleTime: 1000 * 60 });
  queryClient.setQueryDefaults(['plugins'], { staleTime: 1000 * 60 * 5 });
  queryClient.setQueryDefaults(['rawiqdata'], { staleTime: Infinity });
  queryClient.setQueryDefaults(['iqData'], { staleTime: 5, cacheTime: 10 });
  queryClient.setQueryDefaults(['user-settings'], { staleTime: Infinity });
  queryClient.setQueryDefaults(['smart-query'], { staleTime: 1000 * 60 * 60 * 24 });

  return queryClient;
}
