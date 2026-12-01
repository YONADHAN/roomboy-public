import { api, isNotFoundError } from '@/lib/api';

/** Public business contact, as returned by GET /api/v1/public/contact. */
export interface BusinessContact {
    displayName: string;
    description?: string;
    phoneNumbers: Array<{
        label: string;
        number: string;
        isPrimary?: boolean;
    }>;
    email?: string;
    socialLinks?: Array<{
        platform: string;
        url: string;
    }>;
    website?: string;
}

export const contactService = {
    /**
     * Returns the active business contact configured in the admin dashboard,
     * or null when none has been set up yet. Network/server errors are thrown
     * so the UI can show its error state instead of fabricated details.
     */
    getActiveContact: async (): Promise<BusinessContact | null> => {
        try {
            return await api.get<BusinessContact>('/contact', { cache: 'no-store' });
        } catch (error) {
            if (isNotFoundError(error)) return null;
            throw error;
        }
    },
};
