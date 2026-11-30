"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCreatePostMutation } from "@/hooks/forum/useCreatePostMutation";
import { CreatePostDto } from "@/types/forum/CreatePostDto";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { uploadImage } from "@/api/common/uploadImage";
import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/api/user/getMyProfile";

export default function NewPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const hasAlerted = useRef(false);

  const { data: myProfile, isPending: myProfilePending } = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
  });

  useEffect(() => {
    if (myProfilePending) return;

    if (!myProfile && !hasAlerted.current) {
      hasAlerted.current = true;
      router.replace("/login");
      alert("Please log in to publish a new Post.");
    }
  }, [myProfilePending, myProfile, router]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const uploadedUrl = await uploadImage(file);
      setThumbnail(uploadedUrl);
    } catch (error) {
      console.error("Failed to upload image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createPostMutate, isPending } = useCreatePostMutation();

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setErrorMessage("Please enter the title");
      return;
    }

    if (!trimmedContent) {
      setErrorMessage("Please enter the content");
      return;
    }

    const createPostPayload: CreatePostDto = {
      title: trimmedTitle,
      content: trimmedContent,
      externalUrl: externalUrl.trim() || undefined,
      thumbnail: thumbnail.trim() || undefined,
    };

    createPostMutate(createPostPayload);
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (myProfilePending) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <main className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
        </main>
      </div>
    );
  }

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-white">
      <HeaderNavbar />

      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-12">
        {/* Header */}
        <div className="mb-3  pb-6">
          <span className="text-xs font-bold tracking-widest text-yellow-400">
            COMMUNITY FORUM
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Create a New Post
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Share AI safety insights, policy debates, or incident breakdowns
            with the global community.
          </p>
        </div>

        <div className=" bg-zinc-900 px-4 py-12 text-white sm:px-6 lg:px-8 border border-yellow-300/40 rounded-xl">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Title */}
            <div>
              <label className="mb-2 block text-sm font-bold text-zinc-300">
                <span className="text-yellow-400">Title *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Implications of Unregulated Open-Source Frontier Models"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Content */}
            <div>
              <label className="mb-2 block text-sm font-bold text-zinc-300">
                <span className="text-yellow-400">Content {"  "}*</span>
              </label>
              <textarea
                rows={12}
                required
                placeholder="Detail your thoughts, arguments, or findings here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 p-4 text-sm text-white focus:border-yellow-300 focus:outline-none leading-relaxed"
              />
            </div>

            {/*  Reference URL */}
            <div>
              <label className="mb-2 block text-sm font-bold text-zinc-300">
                <span className="text-yellow-400">Reference URL</span>
                <span className="text-zinc-600">{"  "}(Optional)</span>
              </label>
              <input
                type="url"
                placeholder="https://"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
              />
            </div>

            {/* Thumbnail URL */}
            <div>
              <label className="mb-2 block text-sm font-bold text-zinc-300">
                <span className="text-yellow-400">Thumbnail Image</span>
                <span className="text-zinc-600"> (Optional)</span>
              </label>
              <div className=" flex items-center  gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className=" w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-yellow-300 file:cursor-pointer file:px-4 file:py-1.5 file:text-xs file:font-extrabold file:text-black hover:file:bg-yellow-400 focus:outline-none disabled:opacity-50 cursor-pointer"
                />
              </div>
              {isUploading && (
                <div className="ms-3 flex flex-col gap-2 ">
                  <p className="mt-3 text-xs text-yellow-400">
                    Uploading image...
                  </p>
                  <div className="ms-8 h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
                </div>
              )}
              {thumbnail && !isUploading && (
                <div className="ms-2 mt-3 flex items-center gap-3">
                  <img
                    src={thumbnail}
                    alt="Thumbnail preview"
                    className="h-40 w-60 rounded-lg border border-zinc-800 object-contain"
                  />
                </div>
              )}
            </div>

            {errorMessage && (
              <p className="-mb-1 text-sm text-center font-medium text-red-500">
                {errorMessage}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4 border-t border-zinc-800 pt-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-6 py-3 text-xs font-bold text-zinc-300 transition hover:border-red-500 hover:text-red-400 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-yellow-300 px-8 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
              >
                {isPending ? "Publishing..." : "Publish"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <FooterNavbar />
    </div>
  );
}
