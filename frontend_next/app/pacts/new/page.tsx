"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import { UserProfile } from "@/types/user/UserProfile";
import { getMyProfile } from "@/api/user/getMyProfile";
import { useCreatePactMutation } from "@/hooks/pact/useCreatePactMutation";
import { CreatePactDto } from "@/types/pact/CreatePactDto";

export default function NewPactPage() {
  const router = useRouter();
  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [statement, setStatement] = useState<string>("");
  const [goal, setGoal] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, "");

    if (!rawValue) {
      setGoal("");
      return;
    }

    const formattedValue = Number(rawValue).toLocaleString("en-US");
    setGoal(formattedValue);
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: myProfile } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
  });

  useEffect(() => {
    if (myProfile?.role !== "ADMIN") {
      router.replace("/");
    }
  }, [router, myProfile]);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createPactMutate, isPending: createPactPending } =
    useCreatePactMutation({
      onErrorCallback: (msg) => setErrorMessage(msg),
    });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedStatement = statement.trim();

    if (!trimmedTitle) {
      setErrorMessage("Please enter the title");
      return;
    }

    if (!trimmedCategory) {
      setErrorMessage("Please enter the category");
      return;
    }

    if (!trimmedStatement) {
      setErrorMessage("Please enter the statement");
      return;
    }

    const numericGoal = Number(goal.replace(/,/g, ""));

    if (!numericGoal) {
      setErrorMessage("Please enter a valid goal signature.");
      return;
    }

    if (numericGoal < 1) {
      setErrorMessage("goal signature must be at least 1.");
      return;
    }

    if (numericGoal > 8000000000) {
      setErrorMessage("Goal signature cannot exceed 8 billion.");
      return;
    }

    const createPactPayload: CreatePactDto = {
      title: trimmedTitle,
      statement: trimmedStatement,
      category: trimmedCategory,
      goal: numericGoal,
    };

    createPactMutate(createPactPayload);
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-between selection:bg-yellow-300 selection:text-black">
      {/* 상단 네비게이션바 컴포넌트 */}
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-3xl px-6 py-12 flex-grow">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between border-b border-zinc-900 pb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">
              Draft a Global Pact
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Propose a public statement or declaration against harmful AI
              deployment.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-yellow-300/40 bg-zinc-950 p-8 shadow-2xl space-y-6"
        >
          {/* Title Input */}
          <div>
            <label
              htmlFor="title"
              className="block text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wider"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Global Moratorium on Autonomous Lethal AI Systems"
              maxLength={100}
              required
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wider"
            >
              Category
            </label>
            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Global Moratorium on Autonomous Lethal AI Systems"
              maxLength={100}
              required
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Statement Textarea */}
          <div>
            <label
              htmlFor="statement"
              className="block text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wider"
            >
              Statement & Terms
            </label>
            <textarea
              id="statement"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Detail the core principles, arguments, and collective demands of this pact..."
              rows={8}
              required
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none resize-none"
            />
          </div>
          <div>
            <label
              htmlFor="goal"
              className="block text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wider"
            >
              Goal Signature
            </label>
            <input
              id="goal"
              type="text"
              inputMode="numeric"
              value={goal}
              placeholder="e.g., 10,000"
              required
              onChange={handleGoalChange}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="my-6 rounded-xl text-center  text-[13px]  text-red-500">
              {errorMessage}
            </div>
          )}

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-900">
            <Link
              href="/pacts"
              className="rounded-xl border border-zinc-800 px-5 py-3 text-sm font-bold text-zinc-400 transition hover:text-white hover:bg-red-500"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createPactPending}
              className="cursor-pointer rounded-xl bg-yellow-300 px-6 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50"
            >
              {createPactPending ? "Publishing Pact..." : "Publish Global Pact"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
