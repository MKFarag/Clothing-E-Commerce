import type { EmailLog } from '../types';
import { createSeedEmailLogs } from './_mock/seed';
import { delay, readStoredList, STORAGE_KEYS } from './_mock/storage';

export const emailLogApi = {
  async list(): Promise<EmailLog[]> {
    await delay();
    const logs = readStoredList(STORAGE_KEYS.EMAIL_LOGS, createSeedEmailLogs);
    return [...logs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
};
