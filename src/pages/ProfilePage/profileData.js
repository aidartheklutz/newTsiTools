export const PROFILE_STORAGE_KEY = "tsitools-profile-v1";
export const SCHEDULE_STORAGE_KEY = "tsitools-profile-schedule-v1";
export const REMINDERS_STORAGE_KEY = "tsitools-profile-reminders-v1";
export const REMINDER_NOTIFICATIONS_STORAGE_KEY =
  "tsitools-profile-reminder-notifications-v1";

export const reminderPlaceholders = [
  "Сдать эссе",
  "Подготовиться к квизу",
  "Сдать проект",
  "Подготовить презентацию",
  "Прорешать задачи",
];

export function readStoredValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function readStoredProfileName() {
  const profile = readStoredValue(PROFILE_STORAGE_KEY, null);
  return typeof profile?.name === "string" ? profile.name.trim() : "";
}
