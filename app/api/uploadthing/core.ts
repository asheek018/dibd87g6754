import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth";

const f = createUploadthing();

/** Only signed-in admins may upload. Runs on the server before UploadThing issues an upload URL. */
async function requireAdmin({ req }: { req: Request }) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) throw new UploadThingError("Please sign in to upload files.");
  if (session.user.role !== "admin") throw new UploadThingError("Only admins can upload files.");
  return { userId: session.user.id };
}

/**
 * Upload routes used by the dashboard. Files are stored on UploadThing and
 * served from https://<app-id>.ufs.sh, which next/image optimises.
 */
export const uploadRouter = {
  /** Featured images, thumbnails, logos and images inside articles. */
  imageUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => {
      console.info(`[uploadthing] image uploaded by ${metadata.userId}: ${file.ufsUrl}`);
      return { url: file.ufsUrl, name: file.name };
    }),

  /** Images or short videos inserted into articles, service pages and case studies. */
  mediaUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    video: { maxFileSize: "64MB", maxFileCount: 1 },
  })
    .middleware(requireAdmin)
    .onUploadComplete(async ({ metadata, file }) => {
      console.info(`[uploadthing] media uploaded by ${metadata.userId}: ${file.ufsUrl}`);
      return { url: file.ufsUrl, name: file.name, type: file.type };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
