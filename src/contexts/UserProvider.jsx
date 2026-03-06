//UserProvider.jsx

import { useContext, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider ({children}) {

  const initialUser = {
    isLoggedIn: false,
    name: '',
    email: ''
  };

  const API_URL = import.meta.env.VITE_API_URL;

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("session");
    return saved ? JSON.parse(saved) : initialUser;
  });

  const login = async (email, password) => {
  try {
    const res = await fetch(`${API_URL}/api/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return false;

    const profileRes = await fetch(`${API_URL}/api/user/profile`, { credentials: "include" });
    if (!profileRes.ok) return false;
    const profile = await profileRes.json();

    const newUser = { isLoggedIn: true, email: profile.email, username: profile.username, role: profile.role, id: profile._id };
    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
    return true;
  } catch (e) {
    return false;
  }
  };

  const logout = async () => {
    const result = await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include"
    });
    const newUser = { isLoggedIn: false, name: '', email: '' };
    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
  }

  return (
    <UserContext.Provider value={{user, login, logout}}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser () {
  return useContext(UserContext);
}