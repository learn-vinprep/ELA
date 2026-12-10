// The portal uses only server-side Auth flows. Do not initialize browser Auth
// against these HttpOnly session cookies without redesigning the session model.
export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/"
};
