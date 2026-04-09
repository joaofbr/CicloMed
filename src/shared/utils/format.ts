import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type ApiValidationErrors = Record<string, string[] | undefined>;

interface ApiErrorPayload {
    message?: string;
    title?: string;
    errors?: ApiValidationErrors;
}

export function parseApiDate(date: Date | string): Date {
    if (date instanceof Date) {
        return new Date(date);
    }

    const dateOnlyMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dateOnlyMatch) {
        const [, year, month, day] = dateOnlyMatch;
        return new Date(Number(year), Number(month) - 1, Number(day));
    }

    return new Date(date);
}

export function formatDate(date: Date | string): string {
    return format(parseApiDate(date), 'dd/MM/yyyy', { locale: ptBR });
}

export function formatDateLong(date: Date | string): string {
    return format(parseApiDate(date), 'EEEE, d MMMM yyyy', { locale: ptBR });
}

export function formatPhone(phone: string): string {
    return phone.replace(/\D/g, '').replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');
}

export function daysFromNow(date: Date | string): string {
    const dateObj = parseApiDate(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dateObj.setHours(0, 0, 0, 0);

    const days = differenceInDays(dateObj, today);

    if (days === 0) return 'Hoje';
    if (days === 1) return 'Amanhã';
    if (days === -1) return 'Ontem';
    if (days > 0) return `Em ${days} dias`;
    return `${Math.abs(days)} dias atrás`;
}

export function extractApiErrorMessage(error: unknown): string {
    if (error && typeof error === 'object') {
        const apiError = error as {
            response?: { data?: ApiErrorPayload };
            data?: ApiErrorPayload;
            message?: string;
        };

        const payload = apiError.response?.data ?? apiError.data;
        const validationMessage = payload?.errors
            ? Object.values(payload.errors).flat().find((message): message is string => Boolean(message?.trim()))
            : undefined;

        if (validationMessage) return validationMessage;
        if (payload?.message?.trim()) return payload.message;
        if (payload?.title?.trim()) return payload.title;
        if (apiError.message?.trim()) return apiError.message;
    }

    if (error instanceof Error && error.message.trim()) {
        return error.message;
    }

    return 'Erro inesperado';
}
