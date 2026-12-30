import z from "zod";

const PUSH_HOSTS = [
  "fcm.googleapis.com",
  ".push.services.mozilla.com",
  ".push.apple.com",
  ".notify.windows.com",
];

const endpoint = z
  .url({
    protocol: /^https/,
  })
  .refine((value) => {
    const { hostname } = new URL(value);
    return PUSH_HOSTS.some((h) =>
      h.startsWith(".") ? hostname.endsWith(h) : hostname === h,
    );
  });

export const subscriptionSchema = z.object({
  endpoint,
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});

export const unsubscribeSchema = z.object({ endpoint: z.string().min(1) });
