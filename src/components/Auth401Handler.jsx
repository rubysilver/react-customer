import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { setOn401 } from "../api/client.js";
import { AuthContext } from "../context/authContext";

export function Auth401Handler() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    setOn401(() => {
      logout();
      navigate("/login", { state: { message: "Session expired, please log in again." } });
    });
    return () => setOn401(null);
  }, [logout, navigate]);

  return null;
}
