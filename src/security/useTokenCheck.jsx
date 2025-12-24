// useTokenCheck.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function useTokenCheck() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function check() {
      const token = localStorage.getItem("token");

      if (!token) {
        console.log("token not found");
        navigate("/"); // редирект на страницу авторизации
        return;
      }

      try {
        const res = await axios.get(`${import.meta.env.VITE_API}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        setUser(res.data);
      } catch (err) {
        console.error("Ошибка токена:", err.response?.data || err.message);
        localStorage.removeItem("token");
        navigate("/");
      }
    }

    check();
  }, [navigate]);

  return user;
}
