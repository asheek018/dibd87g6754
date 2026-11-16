"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";

export type UploadedMedia = { url: string; name: string; isVideo: boolean };

const LIMITS = { image: 4 * 1024 * 1024, video: 64 * 1024 * 1024 };

/**
 * Uploads one image (or video, when `allowVideo`) to UploadThing and returns
 * its public URL. Uses the typed helper so the same admin-only server routes
 * guard every upload.
 */
export function MediaUploadButton({
  allowVideo = false,
  label,
  onUploaded,
  className,
}: {
  allowVideo?: boolean;
  label?: string;
  onUploaded: (media: UploadedMedia) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { startUpload, isUploading } = useUploadThing(allowVideo ? "mediaUploader" : "imageUploader", {
    onUploadProgress: (p) => setProgress(p),
    onUploadError: (e) => {
      setProgress(null);
      setError(e.message || "Upload failed. Please try again.");
    },
  });

  async function handleFile(file: File) {
    setError(null);
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isImage && !(allowVideo && isVideo)) {
      setError(allowVideo ? "Choose an image or a video file." : "Choose an image file.");
      return;
    }
    if (file.size > (isVideo ? LIMITS.video : LIMITS.image)) {
      setError(isVideo ? "Videos must be 64 MB or smaller." : "Images must be 4 MB or smaller.");
      return;
    }
    setProgress(0);
    const result = await startUpload([file]);
    setProgress(null);
    const uploaded = result?.[0];
    const url = (uploaded?.serverData as { url?: string } | undefined)?.url ?? uploaded?.ufsUrl;
    if (!url) {
      setError((prev) => prev ?? "Upload failed. Please try again.");
      return;
    }
    onUploaded({ url, name: file.name, isVideo });
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void handleFile(file);
        }}
      />
      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-cream/85 transition-colors hover:border-brand-400 hover:text-cream disabled:opacity-60"
      >
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
        {isUploading ? `Uploading${progress !== null ? ` ${progress}%` : "…"}` : (label ?? (allowVideo ? "Upload image or video" : "Upload image"))}
      </button>
      <span aria-live="polite" className="text-xs text-red-300">
        {error ?? ""}
      </span>
    </div>
  );
}
