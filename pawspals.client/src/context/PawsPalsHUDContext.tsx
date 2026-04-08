import React, { createContext, useContext, useState, useCallback } from 'react';
import PawsPalsHUDNotification from './PawsPalsHUDNotification';

interface PawsPalsHUDContextType {
    notify: (message: string, severity?: 'success' | 'error', title?: string) => void;
}

const PawsPalsHUDContext = createContext<PawsPalsHUDContextType | undefined>(undefined);

export const usePawsPalsHUD = () => {
    const context = useContext(PawsPalsHUDContext);
    if (!context) {
        throw new Error('usePawsPalsHUD must be used within a PawsPalsHUDProvider');
    }
    return context;
};

export const PawsPalsHUDProvider = ({ children }: { children: React.ReactNode }) => {
    const [alert, setAlert] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error';
        title: string;
    }>({
        open: false,
        message: '',
        severity: 'success',
        title: 'Pack Intel'
    });
    // think of cleaver pack related alert terms like "Pack Intel"
    // or "Paws Alert" or "Paws Update"
    // or "Pack News" or "Paws News"
    // or "Pack Bulletin" or "Paws Bulletin"
    // or "Pack Dispatch" or "Paws Dispatch"
    // or "Pack Report" or "Paws Report"
    // or "Pack Flash" or "Paws Flash"

    const notify = useCallback((
        message: any,
        severity: 'success' | 'error' = 'success',
        title = 'Pack Dispatch',
    ) => {
        setAlert({
            open: true,
            message,
            severity,
            title
        });
    }, []);

    const closeHUD = () => setAlert((prev: any) => ({
        ...prev,
        open: false
    }));

    return(
        <PawsPalsHUDContext.Provider
            value={{ notify }}>
            {children}
            <PawsPalsHUDNotification
                alert={alert}
                onClose={closeHUD} />
        </PawsPalsHUDContext.Provider>
    );
};
