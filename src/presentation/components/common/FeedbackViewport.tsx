import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Dialog } from './Dialog';

interface ErrorFeedback {
    id: string;
    message: string;
}

interface SuccessFeedback {
    title: string;
    description?: string;
}

interface FeedbackViewportProps {
    errors: ErrorFeedback[];
    success: SuccessFeedback | null;
    onDismissError: (id: string) => void;
    onCloseSuccess: () => void;
}

export function FeedbackViewport({
    errors,
    success,
    onDismissError,
    onCloseSuccess,
}: FeedbackViewportProps) {
    return (
        <>
            <div className="pointer-events-none fixed top-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-3">
                {errors.map((error) => (
                    <div
                        key={error.id}
                        className="pointer-events-auto ml-auto w-full rounded-lg border border-red-300 bg-red-50 p-4 shadow-lg"
                        role="alert"
                        aria-live="assertive"
                    >
                        <div className="flex items-start gap-3">
                            <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-red-900">
                                    Ops... Ocorreu um erro: "{error.message}"
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => onDismissError(error.id)}
                                className="shrink-0 text-red-500 transition-colors hover:text-red-700"
                                aria-label="Fechar notificação de erro"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <Dialog
                open={Boolean(success)}
                onOpenChange={(open) => {
                    if (!open) {
                        onCloseSuccess();
                    }
                }}
                title=""
                description=""
                footer={
                    <button
                        type="button"
                        onClick={onCloseSuccess}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                        Ok
                    </button>
                }
            >
                {success && (
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                            <CheckCircle2 className="text-green-600" size={32} />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900">{success.title}</h2>
                        {success.description && (
                            <p className="mt-2 text-sm text-slate-600">{success.description}</p>
                        )}
                    </div>
                )}
            </Dialog>
        </>
    );
}