import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

/**
 * Everyone who registers gets the "user" role. To make someone an admin,
 * change their role in the database (Neon SQL editor or `npm run db:studio`):
 *   UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
 * Admins can also promote other users from Dashboard → Users.
 */

export const auth = betterAuth({
  appName: "Digital Inventory BD",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },
  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      bannedUserMessage: "Your account has been suspended. Please contact support.",
    }),
    nextCookies(), // must stay last
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
