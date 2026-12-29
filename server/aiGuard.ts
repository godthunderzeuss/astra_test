import { readFileSync } from 'fs';
import type { NextFunction, Request, Response } from 'express';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const { projectId } = JSON.parse(
  readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'),
) as { projectId: string };

initializeApp({ projectId });

// Muốn đổi số lượt thì sửa ba dòng này.
const PER_USER_PER_MINUTE = 5;
const PER_USER_PER_DAY = 20;
const ALL_USERS_PER_DAY = 500;

// Bộ đếm nằm trong bộ nhớ: khởi động lại máy chủ sẽ đếm lại từ đầu.
let currentDay = '';
let totalToday = 0;
const users = new Map<string, { today: number; recent: number[] }>();

export async function aiGuard(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  let uid: string;
  try {
    if (!token) throw new Error('missing token');
    const decoded = await getAuth().verifyIdToken(token);
    if (!decoded.email_verified) throw new Error('email not verified');
    uid = decoded.uid;
  } catch {
    res.status(401).json({ code: 'LOGIN_REQUIRED', message: 'Vui lòng đăng nhập bằng Google để dùng AI.' });
    return;
  }

  const now = Date.now();
  // Ngày được tính theo giờ Việt Nam.
  const day = new Date(now).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  if (day !== currentDay) {
    currentDay = day;
    totalToday = 0;
    users.clear();
  }

  const usage = users.get(uid) ?? { today: 0, recent: [] };
  usage.recent = usage.recent.filter((t) => now - t < 60_000);

  const limit =
    totalToday >= ALL_USERS_PER_DAY
      ? 'Hôm nay trang đã dùng hết lượt AI. Vui lòng quay lại vào ngày mai.'
      : usage.today >= PER_USER_PER_DAY
        ? `Bạn đã dùng hết ${PER_USER_PER_DAY} lượt AI hôm nay.`
        : usage.recent.length >= PER_USER_PER_MINUTE
          ? 'Bạn thao tác hơi nhanh. Vui lòng chờ một phút rồi thử lại.'
          : null;
  if (limit) {
    res.status(429).json({ code: 'RATE_LIMIT', message: limit });
    return;
  }

  usage.today += 1;
  usage.recent.push(now);
  users.set(uid, usage);
  totalToday += 1;
  next();
}
