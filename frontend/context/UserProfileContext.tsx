
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import {
    getUserProfile,
    type UserProfile,
} from "@/lib/api/profile";

interface UserProfileContextType {
    profile: UserProfile | null;
    loading: boolean;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(
    undefined
);

export function UserProfileProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadProfile() {
            const token = localStorage.getItem("accessToken");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const userProfile = await getUserProfile(token);
                setProfile(userProfile);
            } catch (error) {
                console.error("Unable to load user profile:", error);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    return (
        <UserProfileContext.Provider value={{ profile, loading }}>
            {children}
        </UserProfileContext.Provider>
    );
}

export function useUserProfile() {
    const context = useContext(UserProfileContext);

    if (!context) {
        throw new Error(
            "useUserProfile must be used within UserProfileProvider"
        );
    }

    return context;
}
