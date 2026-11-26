"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import HeaderNavbar from "@/components/HeaderNavbar";
import { useLoginMutation } from "@/hooks/auth/useLoginMutation";
import { LoginDto } from "@/types/auth/LoginDto";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: loginMutate, isPending: loginPending } = useLoginMutation({
    onErrorCallback: (msg) => setError(msg),
  });

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = formData.email.trim();
    const trimmedPassword = formData.password.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address");
      return;
    }

    if (!trimmedPassword) {
      setError("Please enter your password");
      return;
    }

    const loginPayload: LoginDto = {
      email: trimmedEmail,
      password: trimmedPassword,
    };

    loginMutate(loginPayload);
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleGoogleLogin = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    window.location.href = `${apiUrl}/auth/google`;
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////
  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      {/* Main Login Container */}
      <main className="flex flex-1 items-center justify-center px-6 py-12 ">
        <div className="w-full max-w-[480px] p-10 sm:p-12 rounded-2xl border  border-yellow-300/40 bg-zinc-950 p-8 shadow-2xl">
          <div className="mb-8 text-center">
            <span className="inline-block rounded px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
              Welcome Back
            </span>
            <h1 className="mt-3 font-black tracking-tight text-white text-3xl">
              Log in to{" "}
              <span className="bg-yellow-300 text-black">CatastrophAI</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Continue your stand against AI catastrophe.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-yellow-400"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="citizen@example.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="text-xs font-bold uppercase tracking-wider text-yellow-400"
              >
                Password
              </label>

              <div className="flex flex-col items-end gap-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Please enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
                />
                <Link
                  href="/forgot-password"
                  className="text-xs text-zinc-400 hover:text-yellow-300"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="-mb-1 rounded-lg text-center   px-4 py-3 text-sm font-medium text-red-500">
                {error}
              </div>
            )}

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={loginPending}
              className="cursor-pointer mt-2 w-full rounded-lg bg-yellow-300 py-3.5 text-base font-extrabold text-black transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loginPending ? "Logging in..." : "Log In"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[13px] font-semibold  text-zinc-500">
              or continue with
            </span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          {/* Google Login Button (하단 배치 및 제공해주신 스타일 반영) */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="cursor-pointer flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-700 bg-zinc-100 px-4 py-3 text-base font-bold text-black transition hover:border-yellow-300 hover:bg-zinc-200"
          >
            <Image
              src="/google_logo.png"
              alt="Google logo"
              width={18}
              height={18}
              className="object-contain"
            />
            Continue with Google
          </button>
        </div>
      </main>
    </div>
  );
}
