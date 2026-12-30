import { api } from "../api/client";

export const pushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window;

export async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

function toBytes(key: string) {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export async function enablePush() {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Notifications are blocked for this site");
  }

  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration)
    throw new Error("Reminders work only in the built app (npm run preview)");

  const {publicKey} = await api<{publicKey:string}>("/push/public-key")
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly:true,
    applicationServerKey:toBytes(publicKey)
  })

  await api("/push/subscribe",subscription.toJSON(),"POST")
}

export async function disablePush(){
   const subscription = await currentSubscription();
  if (!subscription) return;
  await api("/push/unsubscribe", { endpoint: subscription.endpoint }, "POST");
  await subscription.unsubscribe();
}
