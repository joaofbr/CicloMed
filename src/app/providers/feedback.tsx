import React from 'react';
import { FeedbackViewport } from '../../presentation/components/common';

interface ErrorFeedbackItem {
    id: string;
    message: string;
}

interface SuccessFeedbackItem {
    title: string;
    description?: string;
}

interface FeedbackContextValue {
    showError: (message: string) => void;
    showSuccess: (title: string, description?: string) => void;
}

const FeedbackContext = React.createContext<FeedbackContextValue | undefined>(undefined);

interface FeedbackProviderProps {
    children: React.ReactNode;
}

export function FeedbackProvider({ children }: FeedbackProviderProps) {
    const [errors, setErrors] = React.useState<ErrorFeedbackItem[]>([]);
    const [success, setSuccess] = React.useState<SuccessFeedbackItem | null>(null);

    const dismissError = React.useCallback((id: string) => {
        setErrors((currentErrors) => currentErrors.filter((error) => error.id !== id));
    }, []);

    const showError = React.useCallback((message: string) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

        setErrors((currentErrors) => [...currentErrors, { id, message }]);

        window.setTimeout(() => {
            setErrors((currentErrors) => currentErrors.filter((error) => error.id !== id));
        }, 5000);
    }, []);

    const showSuccess = React.useCallback((title: string, description?: string) => {
        setSuccess({ title, description });
    }, []);

    const closeSuccess = React.useCallback(() => {
        setSuccess(null);
    }, []);

    const value = React.useMemo(
        () => ({
            showError,
            showSuccess,
        }),
        [showError, showSuccess]
    );

    return (
        <FeedbackContext.Provider value={value}>
            {children}
            <FeedbackViewport
                errors={errors}
                success={success}
                onDismissError={dismissError}
                onCloseSuccess={closeSuccess}
            />
        </FeedbackContext.Provider>
    );
}

export function useFeedback() {
    const context = React.useContext(FeedbackContext);

    if (!context) {
        throw new Error('useFeedback must be used within a FeedbackProvider');
    }

    return context;
}