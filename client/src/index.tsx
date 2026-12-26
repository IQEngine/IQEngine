import React from 'react';
import 'swagger-ui-react/swagger-ui.css';
// @ts-ignore
import reportWebVitals from '@/utils/reportWebVitals';
import { RouterProvider } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { FeatureFlagsProvider } from '@/hooks/use-feature-flags';
import { useRouter } from '@/hooks/use-router';
import { useAuthProvider } from '@/auth/hooks/use-auth-provider';
import { createQueryClient } from '@/api/query-client';

const container = document.getElementById('root');
if (!container) throw new Error('No root element found');
const root = createRoot(container);

// React Query stuff
const queryClient = createQueryClient();

const { router } = useRouter();
const { AuthProvider } = useAuthProvider();
root.render(
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <FeatureFlagsProvider flags={null}>
        <RouterProvider router={router} />
      </FeatureFlagsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

// For measuring performance uncomment the following.  see https://create-react-app.dev/docs/measuring-performance/
//reportWebVitals(console.log);
