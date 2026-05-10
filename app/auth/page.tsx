"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function AuthPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // SIGNUP
  const signUp = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Signup Successful");
    }
  };

  // LOGIN
  const login = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-6">

      <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md">

        {/* Title */}
        <h1 className="text-4xl font-bold text-center mb-4">
          Todo App
        </h1>

        <p className="text-center text-gray-500 mb-10">
          Login or Signup to manage your tasks
        </p>

        <div className="space-y-5">

          {/* Email */}
          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 p-4 rounded-xl outline-none"
          />

          {/* Password */}
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 p-4 rounded-xl outline-none"
          />

          {/* Signup Button */}
          <button
            onClick={signUp}
            className="w-full bg-black text-white p-4 rounded-xl hover:bg-gray-800 transition"
          >
            Signup
          </button>

          {/* Login Button */}
          <button
            onClick={login}
            className="w-full bg-blue-600 text-white p-4 rounded-xl hover:bg-blue-700 transition"
          >
            Login
          </button>

        </div>

      </div>

    </div>
  );
}