'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { BusinessContact, contactService } from '@/services/contact.service';

interface ContactContextType {
    contact: BusinessContact | null;
    isOpen: boolean;
    isLoading: boolean;
    /** True when the request failed (as opposed to no contact being configured). */
    hasError: boolean;
    openContact: () => void;
    closeContact: () => void;
    retry: () => void;
}

const ContactContext = createContext<ContactContextType | undefined>(undefined);

export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [contact, setContact] = useState<BusinessContact | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const loaded = useRef(false);
    const inFlight = useRef(false);

    const load = useCallback(async () => {
        if (loaded.current || inFlight.current) return;
        inFlight.current = true;
        setIsLoading(true);
        setHasError(false);
        try {
            setContact(await contactService.getActiveContact());
            loaded.current = true;
        } catch (err) {
            console.error('Failed to load contact details', err);
            setHasError(true);
        } finally {
            inFlight.current = false;
            setIsLoading(false);
        }
    }, []);

    const openContact = useCallback(() => {
        setIsOpen(true);
        // Fetch on first open; failed requests are retried on the next open.
        void load();
    }, [load]);

    const closeContact = useCallback(() => {
        setIsOpen(false);
    }, []);

    const retry = useCallback(() => {
        void load();
    }, [load]);

    return (
        <ContactContext.Provider value={{
            contact,
            isOpen,
            isLoading,
            hasError,
            openContact,
            closeContact,
            retry,
        }}>
            {children}
        </ContactContext.Provider>
    );
};

export const useContact = () => {
    const context = useContext(ContactContext);
    if (context === undefined) {
        throw new Error('useContact must be used within a ContactProvider');
    }
    return context;
};
