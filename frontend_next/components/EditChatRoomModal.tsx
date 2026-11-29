"use client";

import React, { useState, useEffect } from "react";
import { EditChatRoomModalProps } from "@/types/chats/EditChatRoomModalProps";
import { UpdateChatRoomDto } from "@/types/chats/ UpdateChatRoomDto";
import { useUpdateChatRoomMutation } from "@/hooks/chats/useUpdateChatRoomMutation";

export default function EditChatRoomModal({
  isOpen,
  onClose,
  roomId,
  initialTitle,
  initialDescription,
}: EditChatRoomModalProps) {
  const [editTitle, setEditTitle] = useState(initialTitle);
  const [editDescription, setEditDescription] = useState(initialDescription);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (isOpen) {
      setEditTitle(initialTitle);
      setEditDescription(initialDescription);
    }
  }, [isOpen, initialTitle, initialDescription]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: updateRoomMutate, isPending: isUpdating } =
    useUpdateChatRoomMutation(roomId);

  const handleUpdateSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      alert("Please enter a title.");
      return;
    }

    if (!editDescription.trim()) {
      alert("Please enter a description");
      return;
    }

    const updateChatRoomPayload: UpdateChatRoomDto = {
      title: editTitle.trim(),
      description: editDescription.trim(),
    };

    updateRoomMutate(updateChatRoomPayload,  {
      onSuccess: () => {
        onClose();
      },
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70  backdrop-blur-xs px-4">
      <div className="w-full max-w-xl p-10 rounded-2xl border  bg-zinc-900  shadow-2xl border-yellow-300/40">
        <div className="mb-6 flex items-center justify-between border-b border-zinc-700 pb-4">
          <h2 className="text-xl font-bold text-white mb-1">Edit Chat Room</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-bold text-zinc-400  hover:text-red-500 cursor-pointer"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleUpdateSubmit} className="space-y-6 pt-1 ">
          <div>
            <label className="block text-[13px] font-semibold text-yellow-400  mb-1">
              Title
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={50}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] text-yellow-400 font-semibold  mb-1">
              Description
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              maxLength={255}
              rows={5}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 hover:border-red-400 hover:text-red-400 px-4 py-2 text-[13px] font-bold text-zinc-400 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="rounded-lg bg-yellow-300 px-5 py-2 text-[13px] font-bold text-black hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {isUpdating ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
