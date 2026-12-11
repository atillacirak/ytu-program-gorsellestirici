/**
 * Web Push Bildirim Yöneticisi (PWA Push API & Kilit Ekranı)
 */

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushNotificationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isPushNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

async function fetchVapidPublicKey(apiBase: string): Promise<Uint8Array> {
  const response = await fetch(`${apiBase}/api/uygun-musun/vapid-public-key`, { cache: 'no-store' });
  const data = await response.json();
  if (!response.ok || typeof data.public_key !== 'string') {
    throw new Error(data.detail || 'Web Push bildirimleri şu anda kullanılamıyor.');
  }
  return urlBase64ToUint8Array(data.public_key);
}

function usesPublicKey(subscription: PushSubscription, publicKey: Uint8Array): boolean {
  const existingKey = subscription.options.applicationServerKey;
  if (!existingKey || existingKey.byteLength !== publicKey.length) return false;
  return new Uint8Array(existingKey).every((byte, index) => byte === publicKey[index]);
}

export async function hasCurrentPushSubscription(apiBase: string): Promise<boolean> {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  return !!subscription && usesPublicKey(subscription, await fetchVapidPublicKey(apiBase));
}

export async function subscribeToPush(
  roomCode: string,
  profileId: string,
  apiBase: string
): Promise<{ success: boolean; error?: string }> {
  if (!isPushNotificationSupported()) {
    return { success: false, error: 'Bu tarayıcı kilit ekranı bildirimlerini desteklemiyor.' };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, error: 'Bildirim izni verilmedi.' };
    }

    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const publicKey = await fetchVapidPublicKey(apiBase);
    const roomUrl = `${apiBase}/api/uygun-musun/room/${encodeURIComponent(roomCode)}`;

    if (sub && !usesPublicKey(sub, publicKey)) {
      const oldEndpoint = sub.endpoint;
      if (!(await sub.unsubscribe())) {
        return { success: false, error: 'Önceki bildirim aboneliği yenilenemedi. Lütfen tekrar deneyin.' };
      }
      sub = null;
      void fetch(`${roomUrl}/unsubscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: oldEndpoint }),
      }).catch(() => {});
    }

    let created = false;
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey.buffer as ArrayBuffer,
      });
      created = true;
    }

    try {
      const response = await fetch(`${roomUrl}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_id: profileId, subscription: sub.toJSON() }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || 'Sunucuya bildirim aboneliği kaydedilemedi.');
      }
    } catch (error) {
      if (created) await sub.unsubscribe().catch(() => {});
      throw error;
    }

    return { success: true };
  } catch (err) {
    console.error('Push subscription failed:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Bildirim kaydedilirken bir hata oluştu.' };
  }
}

export async function sendTestPush(
  roomCode: string,
  profileId: string,
  apiBase: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${apiBase}/api/uygun-musun/room/${encodeURIComponent(roomCode)}/test-push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile_id: profileId }),
    });
    if (!res.ok) {
      return { success: false, message: 'Test bildirimi gönderilemedi.' };
    }
    return { success: true, message: 'Test bildirimi gönderildi! Telefonunun kilit ekranını kontrol et.' };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : 'İstek başarısız oldu.' };
  }
}
