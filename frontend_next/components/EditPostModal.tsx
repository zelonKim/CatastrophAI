"use client";

import { useState, useEffect } from "react";
import { useUpdateIncidentMutation } from "@/hooks/incident/useUpdateIncidentMutation";
import { UpdateIncidentDto } from "@/types/incident/UpdateIncidentDto";

import { INCIDENT_CATEGORIES } from "@/constants/INCIDENT_CATEGORIES";
import { IncidentStatus } from "@/types/incident/IncidentStatus";
import DatePickerModal from "./DatePickerModal";
import { Calendar } from "lucide-react";
import { COUNTRIES } from "@/constants/COUNTRIES";
import { EditPostModalProps } from "@/types/forum/EditPostModalProps";
import { uploadImage } from "@/api/common/uploadImage";
import { UpdatePostDto } from "@/types/forum/pdatePostDto";
import { useUpdatePostMutation } from "@/hooks/forum/useUpdatePostMutation";

export default function EditPostModal({
  isOpen,
  onClose,
  post,
}: EditPostModalProps) {
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [externalUrl, setExternalUrl] = useState(post.externalUrl || "");
  const [thumbnail, setThumbnail] = useState(post.thumbnail || "");

  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  const { mutate: updatePostMutate, isPending } = useUpdatePostMutation(
    post.id,
  );

  const handlePostSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Please enter the title");
      return;
    }

    if (!content.trim()) {
      setErrorMessage("Please specify the content");
      return;
    }

    if (externalUrl.trim()) {
      try {
        const parsedUrl = new URL(externalUrl.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          setErrorMessage("URL must start with http:// or https://");
          return;
        }
      } catch {
        setErrorMessage("external URL must be a valid URL");
        return;
      }
    }

    const updatePostPayload: UpdatePostDto = {
      title: title.trim(),
      content: content.trim(),
      externalUrl: externalUrl.trim() || "",
      thumbnail: thumbnail.trim() || "",
    };

    updatePostMutate(updatePostPayload, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (isOpen) {
      setTitle(post.title);
      setContent(post.content);
      setExternalUrl(post.externalUrl || "");
      setThumbnail(post.thumbnail || "");
    }
  }, [isOpen, post]);

  if (!isOpen) return null;

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-yellow-300/40 bg-zinc-900 p-6 sm:p-8 scrollbar-none">
        <div className="mb-6 flex items-center justify-between border-b border-zinc-800 pb-4">
          <h2 className="text-lg font-extrabold text-white">Edit Forum Post</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-bold text-zinc-400 hover:bg-zinc-900 hover:text-red-500 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handlePostSubmit} className="space-y-6">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-600  bg-zinc-800 px-4 py-3 text-left transition  text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Content
            </label>
            <textarea
              rows={8}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Link URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-zinc-300">
              <span className="text-yellow-400">Thumbnail Image</span>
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
            <p className="-mb-1 text-[13px] text-center font-medium text-red-500">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 hover:border-red-500 bg-zinc-900 px-5 py-2.5 text-xs font-bold text-zinc-300 hover:text-red-500 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-yellow-300 px-6 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
