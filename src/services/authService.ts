import { User } from '@/types';
import { mockDemoUser } from '@/data/mockData';

const STORAGE_KEY = 'kwarta.user';

// API later: POST /api/auth/login → { user }
export async function login(username: string, password: string): Promise<User> {
  try {
    // 1. Validate the request
    if (!username.trim() || !password) throw new Error('Enter your username and password.');

    // 2. Check the credentials
    const isValid = username === mockDemoUser.username && password === mockDemoUser.password;
    if (!isValid) throw new Error('That username and password don’t match our records.');

    // 3. Remember the signed-in user
    const user: User = { username, email: `${username}@example.com` };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

    // 4. Return the user
    return user;
  } catch (error) {
    console.error('login failed', error);
    throw error;
  }
}

// API later: POST /api/auth/logout
export async function logout(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY);
}

/** The user restored from the last session, if any. */
export function getStoredUser(): User | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as User) : null;
}
