import clsx from 'clsx';

export const cn = (...classes: Parameters<typeof clsx>): string => {
    return clsx(...classes);
};

export function truncate(str: string, length: number = 30): string {
    if (str.length <= length) return str;
    return str.substring(0, length) + '...';
}

export function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
