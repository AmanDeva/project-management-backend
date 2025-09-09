import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = () => {
        localStorage.removeItem('token');
        setCurrentUser(null);
        delete axios.defaults.headers.common['x-auth-token'];
    };

    const getUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['x-auth-token'] = token;
            try {
                const res = await axios.get('https://project-management-backend-95eo.onrender.com/api/users/me');
                setCurrentUser(res.data);
            } catch (err) {
                console.error(err);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const res = await axios.post('https://project-management-backend-95eo.onrender.com/api/users/login', { email, password });
        localStorage.setItem('token', res.data.token);
        await getUser();
    };

    const register = async (name, email, password) => {
        const res = await axios.post('https://project-management-backend-95eo.onrender.com/api/users/register', { name, email, password });
        localStorage.setItem('token', res.data.token);
        await getUser();
    };

    useEffect(() => {
        getUser();
    }, [getUser]);

    const value = {
        currentUser,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
