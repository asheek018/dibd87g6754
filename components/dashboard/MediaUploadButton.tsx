"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";

export type UploadedMedia = { url: string; name: string; isVideo: boolean; key: string; type: string; size: number };

const LIMITS = { image: 8 * 1024 * 1024, video: 128 * 1024 * 1024 };

/** Tells the media library about finished uploads (the server callback does too; duplicates are ignored). */
async function registerUploads(files: UploadedMedia[]) {
  try {
    await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ files: files.map(({ key, url, name, type, size }) => ({ key, url, name, type, size })) }),
    });
  } catch {
    // Not critical: the upload itself succeeded.
  }
}

/**
 * Uploads images (or videos, when `allowVideo`) to UploadThing and returns
 * their public URLs. Every upload is admin-only on the server and is added to
 * the media library.
 */
export function MediaUploadButton({
  allowVideo = false,
  multiple = false,
  label,
  onUploaded,
  className,
  variant = "outline",
}: {
  allowVideo?: boolean;
  multiple?: boolean;
  label?: string;
  onUploaded: (media: UploadedMedia) => void;
  className?: string;
  variant?: "outline" | "primary";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const endpoint = multiple ? "libraryUploader" : allowVideo ? "mediaUploader" : "imageUploader";
  const { startUpload, isUploading } = useUploadThing(endpoint, {
    onUploadProgress: (p) => setProgress(p),
    onUploadError: (e) => {
      setProgress(null);
      setError(e.message || "Upload failed. Please try again.");
    },
  });

  async function handleFiles(list: File[]) {
    setError(null);
    const files: File[] = [];
    for (const file of list) {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      if (!isImage && !((allowVideo || multiple) && isVideo)) {
        setError(`${file.name}: choose an image${allowVideo || multiple ? " or a video" : ""}.`);
        return;
      }
      if (file.size > (isVideo ? LIMITS.video : LIMITS.image)) {
        setError(`${file.name} is too large (images up to 8 MB, videos up to 128 MB).`);
        return;
      }
      files.push(file);
    }
    if (files.length === 0) return;
    setProgress(0);
    const result = await startUpload(files);
    setProgress(null);
    if (!result?.length) {
      setError((prev) => prev ?? "Upload failed. Please try again.");
      return;
    }
    const uploaded: UploadedMedia[] = result.map((r) => {
      const url = (r.serverData as { url?: string } | undefined)?.url ?? r.ufsUrl;
      return { url, name: r.name, key: r.key, type: r.type, size: r.size, isVideo: r.type.startsWith("video/") };
    });
    await registerUploads(uploaded);
    uploaded.forEach(onUploaded);
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={allowVideo || multiple ? "image/*,video/*" : "image/*"}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const list = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (list.length) void handleFiles(list);
        }}
      />
      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors disabled:opacity-60",
          variant === "primary"
            ? "bg-brand-600 text-cream hover:bg-brand-500"
            : "border border-line text-cream/85 hover:border-brand-400 hover:text-cream",
        )}
      >
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
        {isUploading ? `Uploading${progress !== null ? ` ${progress}%` : "…"}` : (label ?? (allowVideo ? "Upload image or video" : "Upload image"))}
      </button>
      {error && (
        <span role="alert" className="max-w-xs text-xs text-red-300">
          {error}
        </span>
      )}
    </div>
  );
}
