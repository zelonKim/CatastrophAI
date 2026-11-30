"use client";

import { useState, useRef } from "react";
import { X, Camera } from "lucide-react";
import { uploadImage } from "@/api/common/uploadImage";
import { UpdateProfileDto } from "@/types/user/UpdateProfileDto";
import { useUpdateProfileMutation } from "@/hooks/user/useUpdateProfileMutation";
import { EditProfileModalProps } from "@/types/user/EditProfileModalProps";
import { COUNTRIES } from "@/constants/COUNTRIES";

export default function EditProfileModal({
  isOpen,
  onClose,
  initialData,
}: EditProfileModalProps) {
  const [nickname, setNickname] = useState(initialData.nickname || "");
  const [bio, setBio] = useState(initialData.bio || "");
  const [country, setCountry] = useState(initialData.country || "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialData.avatarUrl || null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const uploadedUrl = await uploadImage(file);
      setAvatarUrl(uploadedUrl);
    } catch (error) {
      console.error("Failed to upload image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: updateProfileMutate, isPending } = useUpdateProfileMutation({
    onSuccessCallback: onClose,
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!nickname.trim()) {
      setErrorMessage("Please enter the nickname");
      return;
    }

    if (!country.trim()) {
      setErrorMessage("Please enter the country");
      return;
    }

    const updateProfilePayload: UpdateProfileDto = {
      nickname: nickname.trim(),
      country: country.trim(),
      avatarUrl: avatarUrl?.trim() ? avatarUrl : undefined,
      bio: bio.trim() ? bio : undefined,
    };
    updateProfileMutate(updateProfilePayload);
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <h2 className="text-lg font-bold text-white">Edit Profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-5">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-2">
            {isUploading ? (
              <div className="ms-3 flex flex-col gap-2 ">
                <p className="mt-3 text-xs text-yellow-400">
                  Uploading image...
                </p>
                <div className="ms-8 h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group relative h-20 w-20 cursor-pointer overflow-hidden rounded-full border-2 border-zinc-800 bg-zinc-900 hover:border-yellow-300 transition"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xl font-bold text-zinc-900 bg-yellow-300">
                    {nickname.slice(0, 1).toUpperCase() || "U"}
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition">
                  <Camera className="h-5 w-5 text-white" />
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <span className="text-[11px] text-zinc-500">
              Click image to change avatar
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">
              <span className="text-yellow-400">Nickname *</span>
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">
              <span className="text-yellow-400">Country *</span>
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              className="cursor-pointer w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none"
            >
              <option value="" disabled>
                Select your country
              </option>
              {COUNTRIES.map((c) => (
                <option
                  key={c.code}
                  value={c.name}
                  className="bg-zinc-900 text-white"
                >
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">
              <span className="text-yellow-400">Bio</span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell us about yourself..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none resize-none"
            />
          </div>

          {errorMessage && (
            <div className="mb-4 text-center  text-[13px] text-red-500">
              {errorMessage}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="cursor-pointer rounded-xl bg-yellow-300 px-4 py-2 text-xs font-bold text-black hover:bg-yellow-400 transition disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
