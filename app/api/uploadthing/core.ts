import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth";
import { recordMedia } from "@/lib/media";

const f = createUploadthing();

/** Only signed-in admins may upload. Runs on the server before UploadThing issues an upload URL. */
async function requireAdmin({ req }: { req: Request }) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) throw new UploadThingError("Please sign in to upload files.");
  if (session.user.role !== "admin") throw new UploadThingError("Only admins can upload files.");
  return { userId: session.user.id };
}

type Uploaded = { key: string; ufsUrl: string; name: string; type: string; size: number };

/** Adds the file to the media library. The browser also reports it, so a missed callback loses nothing. */
async function saveToLibrary(file: Uploaded, userId: string) {
  try {
    await recordMedia({ key: file.key, url: file.ufsUrl, name: file.name, type: file.type, size: file.size, uploadedBy: userId });
  } catch (error) {
    console.error("[uploadthing] could not record media (run `npm run db:push`?)", error);
  }
  return { url: file.ufsUrl, name: file.name, type: file.type, key: file.key };
}

/**
 * Upload routes used by the dashboard. Files are stored on UploadThing and
 * served from https://<app-id>.ufs.sh, which next/image optimises.
 */
export const uploadRouter = {
  /** One image: featured images, thumbnails, logos, block images. */
  imageUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => saveToLibrary(file, metadata.userId)),

  /** One image or video: media inside articles, pages and video blocks. */
  mediaUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
    video: { maxFileSize: "128MB", maxFileCount: 1 },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => saveToLibrary(file, metadata.userId)),

  /** Several files at once, from the Media library page. */
  libraryUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 20 },
    video: { maxFileSize: "128MB", maxFileCount: 5 },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => saveToLibrary(file, metadata.userId)),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
