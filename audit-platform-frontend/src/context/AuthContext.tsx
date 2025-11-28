import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import { useAccount, useDisconnect } from 'wagmi';
import { mockUsers } from '../services/mockData';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isAuditor: boolean;
    login: (address: string, role?: 'user' | 'auditor') => void;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const { address, isConnected } = useAccount();
    const { disconnect } = useDisconnect();

    // Initialize user from localStorage on mount
    useEffect(() => {
        const savedAddress = localStorage.getItem(STORAGE_KEYS.WALLET_ADDRESS);
        const savedRole = localStorage.getItem(STORAGE_KEYS.USER_ROLE) as 'user' | 'auditor' | null;

        if (savedAddress && savedRole) {
            // Check if it's a mock user
            const mockUser = Object.values(mockUsers).find(u => u.address.toLowerCase() === savedAddress.toLowerCase());

            if (mockUser) {
                setUser(mockUser);
            } else {
                // Create a basic user object
                setUser({
                    id: `user-${Date.now()}`,
                    address: savedAddress,
                    role: savedRole,
                    createdAt: new Date().toISOString(),
                });
            }
        }
    }, []);

    // Update user when wallet connects
    useEffect(() => {
        if (isConnected && address && !user) {
            // Check if this address belongs to a mock user
            const mockUser = Object.values(mockUsers).find(
                u => u.address.toLowerCase() === address.toLowerCase()
            );

            if (mockUser) {
                login(address, mockUser.role);
            } else {
                // Default to regular user role
                login(address, 'user');
            }
        } else if (!isConnected && user) {
            logout();
        }
    }, [isConnected, address]);

    const login = (walletAddress: string, role: 'user' | 'auditor' = 'user') => {
        // Check if it's a mock user
        const mockUser = Object.values(mockUsers).find(
            u => u.address.toLowerCase() === walletAddress.toLowerCase()
        );

        const newUser: User = mockUser || {
            id: `user-${Date.now()}`,
            address: walletAddress,
            role,
            createdAt: new Date().toISOString(),
        };

        setUser(newUser);
        localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, walletAddress);
        localStorage.setItem(STORAGE_KEYS.USER_ROLE, newUser.role);
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(STORAGE_KEYS.WALLET_ADDRESS);
        localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        disconnect();
    };

    const updateUser = (updates: Partial<User>) => {
        if (user) {
            const updatedUser = { ...user, ...updates };
            setUser(updatedUser);
        }
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isAuditor: user?.role === 'auditor',
        login,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
