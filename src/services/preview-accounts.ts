import type { Role } from "../types";

export type ManagedPreviewAccount = {
  id: string;
  username: string;
  fullName: string;
  role: "student" | "secretary";
  ownerId: string;
  groupName?: string;
  status: "pending" | "active";
  createdAt: string;
  passwordSalt?: string;
  passwordHash?: string;
};

const storageKey = "educore.preview.managed-accounts.v1";

function readAccounts(): ManagedPreviewAccount[] {
  try {
    const value = localStorage.getItem(storageKey);
    const parsed = value ? JSON.parse(value) as ManagedPreviewAccount[] : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: ManagedPreviewAccount[]) {
  localStorage.setItem(storageKey, JSON.stringify(accounts));
}

export function listManagedPreviewAccounts(ownerId: string, role?: Role): ManagedPreviewAccount[] {
  return readAccounts().filter((account) => account.ownerId === ownerId && (!role || account.role === role));
}

export function createManagedPreviewAccount(input: {
  ownerId: string; fullName: string; role: "student" | "secretary"; groupName?: string; suffix: string;
}): ManagedPreviewAccount {
  const accounts = readAccounts();
  const prefix = input.role === "student" ? "stu" : "sec";
  const suffix = usernameSlug(input.suffix) || "educore";
  let username = "";
  do { username = `${prefix}-${crypto.randomUUID().slice(0, 6)}-${suffix}`; }
  while (accounts.some((account) => account.username === username));
  const account: ManagedPreviewAccount = {
    id: crypto.randomUUID(), username, fullName: input.fullName.trim(), role: input.role,
    ownerId: input.ownerId, groupName: input.groupName, status: "pending", createdAt: new Date().toISOString(),
  };
  writeAccounts([account, ...accounts]);
  return account;
}

function usernameSlug(value: string): string {
  const map: Record<string, string> = {
    ا: "a", أ: "a", إ: "e", آ: "a", ب: "b", ت: "t", ث: "th", ج: "g", ح: "h", خ: "kh",
    د: "d", ذ: "z", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z",
    ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "h",
    و: "w", ي: "y", ى: "a", ء: "", ئ: "y", ؤ: "w",
  };
  const transliterated = Array.from(value.toLowerCase()).map((character) => map[character] ?? character).join("");
  return transliterated.normalize("NFKD").replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24).replace(/-$/g, "");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}

export async function activateManagedPreviewAccount(username: string, password: string): Promise<boolean> {
  const accounts = readAccounts();
  const accountIndex = accounts.findIndex((account) => account.username.toLowerCase() === username.trim().toLowerCase() && account.status === "pending");
  if (accountIndex < 0) return false;
  const salt = crypto.randomUUID();
  accounts[accountIndex] = {
    ...accounts[accountIndex], status: "active", passwordSalt: salt, passwordHash: await hashPassword(password, salt),
  };
  writeAccounts(accounts);
  return true;
}

export async function verifyManagedPreviewAccount(username: string, password: string): Promise<ManagedPreviewAccount | null> {
  const account = readAccounts().find((item) => item.username.toLowerCase() === username.trim().toLowerCase() && item.status === "active");
  if (!account?.passwordSalt || !account.passwordHash) return null;
  return await hashPassword(password, account.passwordSalt) === account.passwordHash ? account : null;
}

export function managedAccountRoleLabel(role: "student" | "secretary"): string {
  return role === "student" ? "بوابة الطالب" : "الاستقبال";
}

export function activationUrl(username: string): string {
  return `${window.location.origin}/activate?username=${encodeURIComponent(username)}`;
}
