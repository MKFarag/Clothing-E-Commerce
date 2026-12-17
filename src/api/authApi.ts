import { UserRole } from '../constants';
import type { User } from '../types';
import { createSeedUsers, type StoredUser } from './_mock/seed';
import {
  delay,
  generateId,
  readSessionUserId,
  readStoredList,
  STORAGE_KEYS,
  writeSessionUserId,
  writeStoredList,
} from './_mock/storage';

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

function toPublicUser(stored: StoredUser): User {
  return {
    id: stored.id,
    name: stored.name,
    email: stored.email,
    phone: stored.phone,
    role: stored.role,
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    await delay();
    const normalizedEmail = email.trim().toLowerCase();
    const users = readStoredList(STORAGE_KEYS.USERS, createSeedUsers);
    const found = users.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail &&
        user.password === password
    );

    if (!found) {
      throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }

    writeSessionUserId(found.id);
    return toPublicUser(found);
  },

  async register(input: RegisterInput): Promise<User> {
    await delay();
    const normalizedEmail = input.email.trim().toLowerCase();
    if (!input.name.trim() || !normalizedEmail || !input.phone.trim()) {
      throw new Error('يرجى استكمال جميع البيانات المطلوبة');
    }
    if (input.password.length < 6) {
      throw new Error('كلمة المرور يجب أن تكون ٦ أحرف على الأقل');
    }

    const users = readStoredList(STORAGE_KEYS.USERS, createSeedUsers);
    const exists = users.some(
      (user) => user.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      throw new Error('هذا البريد الإلكتروني مسجل بالفعل');
    }

    const created: StoredUser = {
      id: generateId('user'),
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      role: UserRole.CUSTOMER,
      password: input.password,
    };

    writeStoredList(STORAGE_KEYS.USERS, [...users, created]);
    writeSessionUserId(created.id);
    return toPublicUser(created);
  },

  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await delay();
    const sessionUserId = readSessionUserId();
    if (!sessionUserId) {
      throw new Error('يجب تسجيل الدخول أولاً');
    }

    const users = readStoredList(STORAGE_KEYS.USERS, createSeedUsers);
    const index = users.findIndex((user) => user.id === sessionUserId);
    if (index === -1) {
      throw new Error('المستخدم غير موجود');
    }

    if (users[index].password !== currentPassword) {
      throw new Error('كلمة المرور الحالية غير صحيحة');
    }

    if (newPassword.length < 6) {
      throw new Error('كلمة المرور الجديدة يجب أن تكون ٦ أحرف على الأقل');
    }

    const next = [...users];
    next[index] = { ...next[index], password: newPassword };
    writeStoredList(STORAGE_KEYS.USERS, next);
  },

  async me(): Promise<User | null> {
    await delay();
    const sessionUserId = readSessionUserId();
    if (!sessionUserId) {
      return null;
    }

    const users = readStoredList(STORAGE_KEYS.USERS, createSeedUsers);
    const found = users.find((user) => user.id === sessionUserId);
    if (!found) {
      writeSessionUserId(null);
      return null;
    }

    return toPublicUser(found);
  },

  async logout(): Promise<void> {
    await delay();
    writeSessionUserId(null);
  },
};
