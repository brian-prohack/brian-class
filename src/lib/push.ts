import webpush, { PushSubscription as WebPushSubscription } from 'web-push';
import { prisma } from '@/lib/prisma';

// Ensure VAPID keys exist in Settings; generate if missing
async function getVapidKeys() {
  const settings = await prisma.settings.findUnique({ where: { id: '1' } });
  if (!settings) {
    throw new Error('Settings not found');
  }
  if (!settings.vapidPublicKey || !settings.vapidPrivateKey) {
    const keys = webpush.generateVAPIDKeys();
    await prisma.settings.update({
      where: { id: '1' },
      data: { vapidPublicKey: keys.publicKey, vapidPrivateKey: keys.privateKey },
    });
    return keys;
  }
  return { publicKey: settings.vapidPublicKey!, privateKey: settings.vapidPrivateKey! };
}

// Send a push message to a list of subscriptions
async function sendToSubscriptions(subscriptions: any[], payload: string) {
  const { publicKey, privateKey } = await getVapidKeys();
  const vapidDetails = {
    subject: 'mailto:admin@brian-class.com',
    publicKey,
    privateKey,
  };
  const results = [];
  for (const sub of subscriptions) {
    const pushSub: WebPushSubscription = {
      endpoint: sub.endpoint,
      keys: {
        p256dh: sub.p256dh,
        auth: sub.auth,
      },
    };
    try {
      await webpush.sendNotification(pushSub, payload, { vapidDetails });
      results.push({ sub: sub.id, status: 'sent' });
    } catch (e) {
      console.error('Push send error', e);
      results.push({ sub: sub.id, error: e });
    }
  }
  return results;
}

/**
 * Send push notification to all teachers.
 */
export async function sendPushToTeachers(message: string) {
  // Get teacher user ids
  const teachers = await prisma.user.findMany({ where: { role: 'TEACHER' }, select: { id: true } });
  const teacherIds = teachers.map(t => t.id);
  const subs = await prisma.pushSubscription.findMany({ where: { userId: { in: teacherIds } } });
  if (subs.length === 0) return;
  await sendToSubscriptions(subs, message);
}

/**
 * Send push notification to a specific student (by userId).
 */
export async function sendPushToStudent(userId: string, message: string) {
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  if (subs.length === 0) return;
  await sendToSubscriptions(subs, message);
}
