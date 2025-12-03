import React, { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLogin() {
    try {
      const res = await api.post(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        { email, password }
      );

      localStorage.setItem("token", res.data.accessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed");
    }
  }

  return (
    <div className="max-w-md mx-auto p-8">
      <h2 className="text-2xl font-bold">Login</h2>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      <input
        type="email"
        placeholder="Email"
        className="border p-2 w-full mt-4"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        className="border p-2 w-full mt-4"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="bg-blue-600 text-white p-2 rounded mt-4 w-full"
        onClick={handleLogin}
      >
        Login
      </button>

      <p className="mt-4">
        Don’t have an account?{" "}
        <a className="text-blue-600" href="/register">
          Register
        </a>
      </p>
    </div>
  );
}
