"use client";

import Image from "next/image";
import { GoogleLogin } from "@react-oauth/google";

interface GoogleAuthButtonProps {
  onSuccess: (idToken: string) => void;
  onError?: () => void;
}

export default function GoogleAuthButton({ onSuccess, onError }: GoogleAuthButtonProps) {
  return (
    <div className="relative flex w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-lg border bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 hover:border-yellow-400 border-yellow-100">
      <Image
        src="/google_logo.png"
        alt="Google logo"
        width={18}
        height={18}
        className="pointer-events-none object-contain"
      />
      <span className="pointer-events-none">Continue with Google</span>

      <div className="absolute inset-0 flex items-center justify-center opacity-[0.01] scale-125">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            const token = credentialResponse.credential;
            if (token) {
              onSuccess(token);
            } else {
              if (onError) onError();
              else alert("Failed to Google Login");
            }
          }}
          onError={() => {
            if (onError) onError();
            else alert("Failed to Google Login");
          }}
          useOneTap={false}
          text="continue_with"
          width="400"
        />
      </div>
    </div>
  );
}