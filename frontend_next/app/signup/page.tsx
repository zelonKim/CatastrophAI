"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { COUNTRIES } from "@/constants/COUNTRIES";
import HeaderNavbar from "@/components/HeaderNavbar";
import { useSignupMutation } from "@/hooks/auth/useSignupMutation";
import { SignupDto } from "@/types/auth/SignupDto";
import TermsModal from "@/components/TermsModal";
import PrivacyPolicyModal from "@/components/PrivacyPolicyModal";

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    passwordConfirm: "",
    nickname: "",
    country: "US",
    language: "en",
    agreeTerms: false,
    agreePrivacy: false,
  });

  const [error, setError] = useState<string | null>(null);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    const checked =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: signupMutate, isPending: signupPending } = useSignupMutation({
    onErrorCallback: (msg) => setError(msg),
  });

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = formData.email.trim();
    const trimmedNickname = formData.nickname.trim();
    const trimmedPassword = formData.password.trim();
    const trimmedPasswordConfirm = formData.passwordConfirm.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!trimmedNickname) {
      setError("Please enter your nikname");
      return;
    }

    if (trimmedNickname.length < 2) {
      setError("Nickname must be at least 2 characters.");
      return;
    }

    if (trimmedNickname.length > 20) {
      setError("Nickname must be at most 20 characters.");
      return;
    }

    if (!trimmedPassword) {
      setError("Please enter your password");
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(trimmedPassword)) {
      setError(
        "Password must be at least 8 characters with letters and numbers.",
      );
      return;
    }

    if (trimmedPassword !== trimmedPasswordConfirm) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.country) {
      setError("Please select your country");
      return;
    }

    if (!formData.agreeTerms || !formData.agreePrivacy) {
      setError(
        "You must agree to both the Terms of Service and Privacy Policy.",
      );
      return;
    }

    const signupPayload: SignupDto = {
      email: trimmedEmail,
      nickname: trimmedNickname,
      password: trimmedPassword,
      passwordConfirm: trimmedPasswordConfirm,
      country: formData.country,
      agreeTerms: formData.agreeTerms,
      agreePrivacy: formData.agreePrivacy,
    };

    signupMutate(signupPayload);
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      {/* Top Minimal Header */}
      <HeaderNavbar />

      {/* Main Sign-Up Container */}
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-xl rounded-2xl  border border-yellow-300/40 bg-zinc-950 py-8 sm:py-10 px-10 sm:px-12 shadow-2xl">
          <div className="flex flex-col items-center mb-8 text-center">
            <span className=" inline-block rounded  px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
              Create your account
            </span>
            <h1 className=" mt-3 font-black tracking-tight text-white text-3xl">
              Join{" "}
              <span className="bg-yellow-300 text-black">CatastrophAI</span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400">
              Stand with global citizens to prevent AI catastrophe
            </p>
          </div>

          {/* Google OAuth Button (Optional Provider) */}
          <button
            type="button"
            onClick={() => {
              const apiUrl =
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
              window.location.href = `${apiUrl}/auth/google`;
            }}
            className="cursor-pointer flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-700 bg-zinc-100 px-4 py-3 text-base font-bold text-black transition  hover:border-yellow-300  hover:bg-zinc-200"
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

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[13px] font-semibold text-zinc-500">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Nickname */}
            <div>
              <label
                htmlFor="nickname"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-yellow-400"
              >
                Nickname
              </label>
              <input
                id="nickname"
                name="nickname"
                type="text"
                required
                placeholder="At least 2 characters"
                value={formData.nickname}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-yellow-400"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="At least 8 characters with letters & numbers"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="passwordConfirm"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-yellow-400"
              >
                Password Confirm
              </label>
              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                required
                placeholder="Please re-enter the password"
                value={formData.passwordConfirm}
                onChange={handleChange}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Country & Language */}
            <div className="">
              <div>
                <label
                  htmlFor="country"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-yellow-400"
                >
                  Country
                </label>
                <select
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Terms & Privacy Checkboxes */}
            <div className="space-y-2.5 pt-2">
              <label className="flex cursor-pointer items-start gap-3 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="cursor-pointer mt-0.5 h-4 w-4 rounded border-zinc-700 bg-black accent-yellow-300"
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsTermsOpen(true);
                    }}
                    className="cursor-pointer font-semibold text-zinc-100 underline hover:text-yellow-300"
                  >
                    Terms of Service
                  </button>{" "}
                  (Required)
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  name="agreePrivacy"
                  checked={formData.agreePrivacy}
                  onChange={handleChange}
                  className="cursor-pointer mt-0.5 h-4 w-4 rounded border-zinc-700 bg-black accent-yellow-300"
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsPrivacyOpen(true);
                    }}
                    className="cursor-pointer font-semibold text-zinc-100 underline hover:text-yellow-300"
                  >
                    Privacy Policy
                  </button>{" "}
                  (Required)
                </span>
              </label>
            </div>

            {error && (
              <div className="-mb-4 text-center rounded-lg   px-4 py-3 text-sm font-medium text-red-500">
                {error}
              </div>
            )}

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={signupPending}
              className="cursor-pointer  mt-5 w-full rounded-lg bg-yellow-300 py-3.5 text-base font-extrabold text-black transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {signupPending ? "Loading..." : "Create Account"}
            </button>
          </form>
        </div>
      </main>

      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
