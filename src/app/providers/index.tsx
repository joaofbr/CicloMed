import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FeedbackProvider } from './feedback';

const queryClient = new QueryClient();

interface AppProvidersProps {
    children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
    return (
        <QueryClientProvider client={queryClient}>
            <FeedbackProvider>
                {children}
            </FeedbackProvider>
        </QueryClientProvider>
    );
}

export { useFeedback } from './feedback';