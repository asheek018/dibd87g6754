import { generateReactHelpers } from "@uploadthing/react";
import type { UploadRouter } from "@/app/api/uploadthing/core";

/** Typed client helpers for the dashboard's upload buttons. */
export const { useUploadThing } = generateReactHelpers<UploadRouter>();
