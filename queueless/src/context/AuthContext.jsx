import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../api/axiosInstance";

const getUserResponse = (payload) => {
  const user = payload?.user || payload?.data?.user || payload?.data;
  return user && !Array.isArray(user) && typeof user === "object" ? user : null;
};

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/profile");
      setUser(getUserResponse(res.data));
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
      } else {
        console.error("Profile fetch failed:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    const res = await API.post("/auth/login", {
      email,
      password,
    });

    const userData = getUserResponse(res.data);

    setUser(userData);

    return userData;
  };

  const register = async (formData) => {
    const res = await API.post("/auth/register", formData);
    return res.data;
  };

  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);