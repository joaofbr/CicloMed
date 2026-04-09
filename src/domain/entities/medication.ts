export interface Medication {
    id: string;
    name: string;
    description?: string;
    cycleDays?: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}
