import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { usePawsPalsHUD } from './PawsPalsHUDContext';

interface SignalRContextType {
    connection: signalR.HubConnection | null;
    unreadCount: number;
    resetUnreadCount: () => void;
}

const SignalRContext = createContext<SignalRContextType | undefined>(undefined);

export const useSignalR = () => {
    const context = useContext(SignalRContext);

    //  ARCHITECT'S NOTE:  Provide a descriptive error message if the context is used outside of its provider
    if (!context) {
        throw new Error('useSignalR must be used within a SignalRProvider');
    }
    return context;
};

export const SignalRProvider = ({ children }: { children: React.ReactNode }) => {
    const[connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const[unreadCount, setUnreadCount] = useState(0);
    const { notify } = usePawsPalsHUD();

    const resetUnreadCount = useCallback(() => setUnreadCount(0),[]);

    useEffect(() => {
        const token = localStorage.getItem("pawspals_token");
        if (!token) return;

        // 1. RELATIVE PATH: Lets Vite proxy handle the dynamic Aspire ports and CORS!
        const backendUrl = "/hubs/refinery";

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(backendUrl, {
                accessTokenFactory: () => localStorage.getItem("pawspals_token") || "",
                // skipNegotiation: true,
                // transport: signalR.HttpTransportType.WebSockets
            })
            .withAutomaticReconnect([0, 2000, 5000, 10000])
            .configureLogging(signalR.LogLevel.Information)
            .build();

        newConnection.serverTimeoutInMilliseconds = 60000;
        newConnection.keepAliveIntervalInMilliseconds = 15000;

        // 2. BIND LISTENERS BEFORE STARTING (SignalR Best Practice)
        newConnection.on("SafetyStatusUpdate", (data) => {
            notify(
                data.message,
                data.success ? "success" : "error",
                data.success ? "SECURITY_CLEARED" : "SECURITY_ALERT"
            );
        });

        newConnection.on("ReceivePrivateMessage", (senderId, message) => {
            setUnreadCount(prev => prev + 1);
            notify(`Incoming transmission from Pal ${senderId.substring(0,5)}...`, "success", "Pack Link");
        });

        newConnection.on("ReceiveNotification", (data) => {
            setUnreadCount(prev => prev + 1);
            notify(data.summary, data.type === "ALERT" ? "error" : "success", data.from);
        });

        // 3. START CONNECTION, THEN SET STATE
        newConnection.start()
            .then(() => {
                console.log("PawsPals Link: Established Global Connection");
                setConnection(newConnection);
            })
            .catch((err) => console.error("PawsPals Link Connection Error: ", err));

        // 4. CLEANUP: When component unmounts (or user logs out), stop the hub
        return () => {
            newConnection.stop().then(() => console.log("PawsPals Link: Disconnected"));
        };

    // Adding notify to the dependency array ensures we don't use a stale closure
    }, [notify]);

    return (
        <SignalRContext.Provider value={{
            connection,
            unreadCount,
            resetUnreadCount
        }}>
            {children}
        </SignalRContext.Provider>
    );
};
