"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { COUNTRIES } from "@/constants/COUNTRIES";
import TermsModal from "@/components/TermsModal";
import PrivacyPolicyModal from "@/components/PrivacyPolicyModal";
import { getMyProfile } from "@/api/user/getMyProfile";
import { useUpdateProfileMutation } from "@/hooks/user/useUpdateProfileMutation";

interface CompleteProfileDto {
  nickname: string;
  country: string;
  termsAgreedAt: string;
  privacyAgreedAt: string;
}

export default function AgreementPage() {
  const router = useRouter();

  const [nickname, setNickname] = useState("");
  const [country, setCountry] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const handleAllAgree = (checked: boolean) => {
    setTermsAgreed(checked);
    setPrivacyAgreed(checked);
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: myProfile } = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
  });

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (myProfile?.nickname && !nickname) {
      setNickname(myProfile.nickname);
    }

    if (myProfile?.termsAgreedAt && myProfile?.privacyAgreedAt) {
      router.replace("/");
    }
  }, [myProfile, nickname, router]);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: updateProfileMutate, isPending } = useUpdateProfileMutation({
    onSuccessCallback: () => router.replace("/"),
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!nickname.trim()) {
      alert("Please enter your nickname.");
      return;
    }
    if (!country) {
      alert("Please select your country.");
      return;
    }
    if (!termsAgreed || !privacyAgreed) {
      alert("You must agree to both the Terms of Service and Privacy Policy.");
      return;
    }

    const nowIso = new Date().toISOString();

    updateProfileMutate({
      nickname: nickname.trim(),
      country,
      termsAgreedAt: nowIso,
      privacyAgreedAt: nowIso,
    });
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[480px] rounded-2xl border border-yellow-300/40 bg-zinc-950 p-8 sm:p-10">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Complete Your Profile
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Please provide a few more details and agree to our policies to
              finish setting up your CatastrophAI account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nickname 입력 */}
            <div>
              <label
                htmlFor="nickname"
                className="block text-[13px] font-semibold text-zinc-300 mb-2"
              >
                <span className="text-yellow-300"> Nickname *</span>
              </label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Enter your display name"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-yellow-300"
              />
            </div>

            {/* Country 선택 */}
            <div>
              <label
                htmlFor="country"
                className="block text-[13px] font-semibold text-zinc-300 mb-2"
              >
                <span className="text-yellow-300">Country *</span>
              </label>
              <select
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition focus:border-yellow-300"
              >
                <option value="" disabled>
                  Select your country
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 약관 동의 체크박스 영역 */}
            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              {/* 전체 동의 */}
              <label className="flex cursor-pointer items-center gap-3 border-b border-zinc-800 pb-3">
                <input
                  type="checkbox"
                  checked={termsAgreed && privacyAgreed}
                  onChange={(e) => handleAllAgree(e.target.checked)}
                  className="h-4 w-4 accent-yellow-300 cursor-pointer"
                />
                <span className="text-sm font-semibold text-white">
                  Agree to all required terms
                </span>
              </label>

              {/* 이용약관 동의 영역 */}
              <label className="flex cursor-pointer items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={(e) => setTermsAgreed(e.target.checked)}
                    className="h-4 w-4 accent-yellow-300 cursor-pointer"
                  />
                  <span className="text-[13px] text-zinc-300 font-medium">
                    I agree to the Terms of Service{" "}
                    <span className="text-yellow-300">(Required)</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsTermsOpen(true);
                  }}
                  className="text-xs text-zinc-400 underline hover:text-yellow-300 bg-transparent border-none cursor-pointer"
                >
                  View
                </button>
              </label>

              {/* 개인정보 처리방침 동의 영역 */}
              <label className="flex cursor-pointer items-center justify-between">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={privacyAgreed}
                    onChange={(e) => setPrivacyAgreed(e.target.checked)}
                    className="h-4 w-4 accent-yellow-300 cursor-pointer"
                  />
                  <span className="text-[13px] text-zinc-300 font-medium">
                    I agree to the Privacy Policy{" "}
                    <span className="text-yellow-300">(Required)</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsPrivacyOpen(true);
                  }}
                  className="text-xs text-zinc-400 underline hover:text-yellow-300 bg-transparent border-none cursor-pointer"
                >
                  View
                </button>
              </label>
            </div>

            {/* 제출 버튼 */}
            <button
              type="submit"
              disabled={isPending}
              className="cursor-pointer flex w-full items-center justify-center rounded-lg bg-yellow-300 px-4 py-3 text-sm font-bold text-black transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPending ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
              ) : (
                "Complete Signup"
              )}
            </button>
          </form>
        </div>
      </main>

      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />

      {/* 개인정보 처리방침 모달 */}
      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
