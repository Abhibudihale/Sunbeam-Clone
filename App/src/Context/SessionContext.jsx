import { createContext, useContext, useState, useEffect } from "react";

const SessionContext = createContext();

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
};

export const SessionProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const token = sessionStorage.getItem("token");
    const role = sessionStorage.getItem("role");
    const email = sessionStorage.getItem("email");

    if (token && role && email) {
      setUser({
        token,
        role,
        email
      });
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    // userData: { token, role, email }
    sessionStorage.setItem("token", userData.token);
    sessionStorage.setItem("role", userData.role);
    sessionStorage.setItem("email", userData.email);
    setUser(userData);
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("email");
    setUser(null);
  };

  const isLoggedIn = () => {
    return !!user && !!user.token;
  };

  const isAdmin = () => {
    return user?.role === "admin";
  };

  const isStudent = () => {
    return user?.role === "student";
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isLoggedIn,
        isAdmin,
        isStudent
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};
