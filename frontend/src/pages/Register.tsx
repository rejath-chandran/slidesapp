import React, { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleRegister() {
    try {
      const res = await api.post(
        `${import.meta.env.VITE_API_URL}/auth/register`,
        { email, password, name }
      );

      localStorage.setItem("token", res.data.accessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Registration failed");
    }
  }

  return (
    <div className="max-w-md mx-auto p-8">
      <h2 className="text-2xl font-bold">Register</h2>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      <input
        type="text"
        placeholder="Name"
        className="border p-2 w-full mt-4"
        onChange={(e) => setName(e.target.value)}
      />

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
        onClick={handleRegister}
      >
        Register
      </button>

      <p className="mt-4">
        Already have an account?{" "}
        <a className="text-blue-600" href="/login">
          Login
        </a>
      </p>
    </div>
  );
}
