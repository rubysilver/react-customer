import { useCallback, useReducer } from "react";
import * as authApi from "../api/auth.js";
import { AuthContext } from "./authContext.js";

const STORAGE_KEY = "dbapp_token";

const initialState = {
  token: localStorage.getItem(STORAGE_KEY),
  user: null,
  loading: false,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN_START":
    case "REGISTER_START":
      return { ...state, loading: true, error: null };
    case "LOGIN_SUCCESS":
    case "REGISTER_SUCCESS":
      return {
        ...state,
        token: action.payload.token,
        user: action.payload.user ?? null,
        loading: false,
        error: null,
      };
    case "LOGIN_FAIL":
    case "REGISTER_FAIL":
      return { ...state, loading: false, error: action.payload };
    case "LOGOUT":
      return { ...initialState, token: null, user: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const login = useCallback(async (email, password) => {
    dispatch({ type: "LOGIN_START" });
    try {
      const res = await authApi.login({ email, password });
      const token = res.access_token ?? res.accessToken ?? res.token ?? res.jwt;
      if (token) {
        localStorage.setItem(STORAGE_KEY, token);
        dispatch({ type: "LOGIN_SUCCESS", payload: { token, user: { email } } });
        return null;
      }
      throw new Error("No token in response");
    } catch (err) {
      const message = err.message || "Login failed";
      dispatch({ type: "LOGIN_FAIL", payload: message });
      return message;
    }
  }, []);

  const register = useCallback(
    async (name, email, password) => {
      dispatch({ type: "REGISTER_START" });
      try {
        await authApi.register({ name, email, password });
        return login(email, password);
      } catch (err) {
        const message = err.message || "Registration failed";
        dispatch({ type: "REGISTER_FAIL", payload: message });
        return message;
      }
    },
    [login],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: "LOGOUT" });
  }, []);

  const value = {
    token: state.token,
    user: state.user,
    loading: state.loading,
    error: state.error,
    isAuthenticated: !!state.token,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
