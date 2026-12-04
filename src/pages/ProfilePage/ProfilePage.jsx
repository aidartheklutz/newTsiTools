import { useEffect, useMemo, useRef, useState } from "react";
import NavBar from "../../components/NavBar";
import {
  PROFILE_STORAGE_KEY,
  REMINDER_NOTIFICATIONS_STORAGE_KEY,
  REMINDERS_STORAGE_KEY,
  SCHEDULE_STORAGE_KEY,
  readStoredValue,
  reminderPlaceholders,
} from "./profileData";
import "./ProfilePage.css";

const majors = ["SEST", "DHT", "SFHT", "EHI", "DMDT", "ECOL"];
const courseLabels = {
  1: "Первокурсник",
  2: "Второкурсник",
  3: "Третьекурсник",
};
const weekdays = [
  { value: 1, label: "Понедельник" },
  { value: 2, label: "Вторник" },
  { value: 3, label: "Среда" },
  { value: 4, label: "Четверг" },
  { value: 5, label: "Пятница" },
  { value: 6, label: "Суббота" },
  { value: 0, label: "Воскресенье" },
];
const timeHours = Array.from({ length: 24 }, (_, index) =>
  String(index).padStart(2, "0"),
);
const timeMinutes = Array.from({ length: 60 }, (_, index) =>
  String(index).padStart(2, "0"),
);

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function getBishkekHour() {
  const hour = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Bishkek",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

  return Number(hour);
}

function getGreeting(name) {
  const hour = getBishkekHour();

  if (hour >= 22 || hour < 5) return `Не спим, ${name}?`;
  if (hour < 12) return `Доброе утро, ${name}`;
  if (hour < 18) return `Добрый день, ${name}`;
  return `Добрый вечер, ${name}`;
}

function getWeekdayOrder(day) {
  return day === 0 ? 7 : day;
}

function getBishkekScheduleTime() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bishkek",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.filter(({ type }) => type !== "literal").map(({ type, value }) => [type, value]),
  );
  const dayByName = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  return {
    day: dayByName[values.weekday],
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}

function minutesFromTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function normalizeImportedProfile(value) {
  if (!value || typeof value !== "object") return null;
  const course = String(value.course);
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const group = typeof value.group === "string" ? value.group.trim() : "";
  const major = typeof value.major === "string" ? value.major.toUpperCase() : "";
  const needsMajor = course === "2" || course === "3";

  if (!name || !group || !["1", "2", "3"].includes(course)) return null;
  if (needsMajor && !majors.includes(major)) return null;

  return { name, course, group, major: needsMajor ? major : "" };
}

function normalizeImportedSchedule(value) {
  if (!Array.isArray(value)) return null;

  return value
    .filter(
      (item) =>
        item &&
        Number.isInteger(Number(item.day)) &&
        Number(item.day) >= 0 &&
        Number(item.day) <= 6 &&
        typeof item.subject === "string" &&
        item.subject.trim() &&
        /^\d{2}:\d{2}$/.test(item.start) &&
        /^\d{2}:\d{2}$/.test(item.end),
    )
    .map((item) => ({
      id: typeof item.id === "string" ? item.id : createId(),
      day: Number(item.day),
      subject: item.subject.trim(),
      start: item.start,
      end: item.end,
      place: typeof item.place === "string" ? item.place.trim() : "",
    }));
}

function normalizeImportedReminders(value) {
  if (!Array.isArray(value)) return null;

  return value
    .filter((item) => item && typeof item.title === "string" && item.title.trim())
    .map((item) => ({
      id: typeof item.id === "string" ? item.id : createId(),
      title: item.title.trim(),
      date: typeof item.date === "string" ? item.date : "",
      completed: Boolean(item.completed),
    }));
}

function formatReminderDate(value) {
  if (!value) return "Без даты";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part) => String(part).padStart(2, "0");

  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseReminderDate(value) {
  if (!value.trim()) return "";

  const match = value.trim().match(
    /^(\d{2})\/(\d{2})\/(\d{4})\s+([01]\d|2[0-3]):([0-5]\d)$/,
  );
  if (!match) return null;

  const [, day, month, year, hours, minutes] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours),
    Number(minutes),
  );
  const isValid =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day);

  return isValid ? `${year}-${month}-${day}T${hours}:${minutes}` : null;
}

function getCalendarDateValue(value) {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
}

function TimePicker24({ label, value, onChange }) {
  const [hours = "00", minutes = "00"] = value.split(":");
  const fieldName = label.toLowerCase();

  return (
    <fieldset className="schedule-time-field">
      <legend>{label}</legend>
      <div className="schedule-time-control">
        <select
          value={hours}
          aria-label={`Часы: ${fieldName}`}
          onChange={(event) => onChange(`${event.target.value}:${minutes}`)}
        >
          {timeHours.map((hour) => (
            <option value={hour} key={hour}>
              {hour}
            </option>
          ))}
        </select>
        <span aria-hidden="true">:</span>
        <select
          value={minutes}
          aria-label={`Минуты: ${fieldName}`}
          onChange={(event) => onChange(`${hours}:${event.target.value}`)}
        >
          {timeMinutes.map((minute) => (
            <option value={minute} key={minute}>
              {minute}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}

function ProfileSettings({ initialProfile, onSave, onCancel }) {
  const [form, setForm] = useState(
    initialProfile ?? { name: "", course: "1", group: "", major: "" },
  );
  const [error, setError] = useState("");
  const needsMajor = form.course === "2" || form.course === "3";

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalized = {
      name: form.name.trim(),
      course: form.course,
      group: form.group.trim(),
      major: needsMajor ? form.major : "",
    };

    if (
      !normalized.name ||
      !normalized.group ||
      (needsMajor && !normalized.major)
    ) {
      setError("Заполните все обязательные поля.");
      return;
    }

    onSave(normalized);
  };

  return (
    <section className="profile-settings-card">
      <div className="profile-section-heading">
        <div>
          <p className="profile-eyebrow">Мой профиль</p>
          <h1>
            {initialProfile ? "Настройки профиля" : "Давайте познакомимся"}
          </h1>
          <p>
            Данные сохраняются только в этом браузере и используются для вашего
            личного учебного пространства.
          </p>
        </div>
      </div>

      <form className="profile-settings-form" onSubmit={handleSubmit}>
        <label>
          <span>Имя</span>
          <input
            type="text"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Как к вам обращаться?"
            autoComplete="given-name"
          />
        </label>

        <label>
          <span>Курс</span>
          <select
            value={form.course}
            onChange={(event) => updateField("course", event.target.value)}
          >
            <option value="1">Первый курс</option>
            <option value="2">Второй курс</option>
            <option value="3">Третий курс</option>
          </select>
        </label>

        <label>
          <span>Группа</span>
          <input
            type="text"
            value={form.group}
            onChange={(event) => updateField("group", event.target.value)}
            placeholder="Например, SEST-2-25"
          />
        </label>

        {needsMajor && (
          <label>
            <span>Направление</span>
            <select
              value={form.major}
              onChange={(event) => updateField("major", event.target.value)}
            >
              <option value="">Выберите направление</option>
              {majors.map((major) => (
                <option value={major} key={major}>
                  {major}
                </option>
              ))}
            </select>
          </label>
        )}

        {error && <p className="profile-form-error">{error}</p>}

        <div className="profile-form-actions">
          {initialProfile && (
            <button
              type="button"
              className="profile-secondary-button"
              onClick={onCancel}
            >
              Отмена
            </button>
          )}
          <button type="submit">Сохранить профиль</button>
        </div>
      </form>
    </section>
  );
}

function ScheduleSection({ items, onChange }) {
  const [form, setForm] = useState({
    day: "1",
    subject: "",
    start: "08:00",
    end: "09:20",
    place: "",
  });
  const [currentTime, setCurrentTime] = useState(getBishkekScheduleTime);

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setCurrentTime(getBishkekScheduleTime()),
      30_000,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (left, right) =>
          getWeekdayOrder(left.day) - getWeekdayOrder(right.day) ||
          left.start.localeCompare(right.start),
      ),
    [items],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const subject = form.subject.trim();
    if (!subject) return;

    onChange([
      ...items,
      {
        id: createId(),
        day: Number(form.day),
        subject,
        start: form.start,
        end: form.end,
        place: form.place.trim(),
      },
    ]);
    setForm((current) => ({ ...current, subject: "", place: "" }));
  };

  return (
    <section className="profile-tool-card">
      <div className="profile-tool-heading">
        <span className="profile-tool-icon" aria-hidden="true">
          <i className="bi bi-calendar-week-fill"></i>
        </span>
        <div>
          <h2>Расписание</h2>
        </div>
      </div>

      <form className="profile-tool-form schedule-form" onSubmit={handleSubmit}>
        <label>
          <span>День</span>
          <select
            value={form.day}
            onChange={(event) => setForm({ ...form, day: event.target.value })}
          >
            {weekdays.map((day) => (
              <option value={day.value} key={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </label>
        <label className="schedule-subject-field">
          <span>Предмет</span>
          <input
            type="text"
            value={form.subject}
            onChange={(event) =>
              setForm({ ...form, subject: event.target.value })
            }
            placeholder="Название предмета"
            required
          />
        </label>
        <TimePicker24
          label="Начало"
          value={form.start}
          onChange={(start) => setForm({ ...form, start })}
        />
        <TimePicker24
          label="Конец"
          value={form.end}
          onChange={(end) => setForm({ ...form, end })}
        />
        <label>
          <span>Кабинет</span>
          <input
            type="text"
            value={form.place}
            onChange={(event) =>
              setForm({ ...form, place: event.target.value })
            }
            placeholder="Необязательно"
          />
        </label>
        <button type="submit" className="profile-add-button">
          <i className="bi bi-plus-lg" aria-hidden="true"></i>
          Добавить
        </button>
      </form>

      {sortedItems.length === 0 ? (
        <div className="profile-empty-state">
          <i className="bi bi-calendar2" aria-hidden="true"></i>
          <p>Расписание пока пустое.</p>
        </div>
      ) : (
        <div className="schedule-list">
          {weekdays.map((weekday) => {
            const dayItems = sortedItems.filter(
              (item) => item.day === weekday.value,
            );
            if (dayItems.length === 0) return null;

            return (
              <div className="schedule-day" key={weekday.value}>
                <h3>{weekday.label}</h3>
                {dayItems.map((item) => {
                  const isCurrent =
                    item.day === currentTime.day &&
                    currentTime.minutes >= minutesFromTime(item.start) &&
                    currentTime.minutes < minutesFromTime(item.end);

                  return (
                    <div
                      className={`schedule-item${isCurrent ? " current" : ""}`}
                      aria-current={isCurrent ? "time" : undefined}
                      key={item.id}
                    >
                      <time>
                        {item.start}–{item.end}
                      </time>
                      <div>
                        <strong>{item.subject}</strong>
                        {item.place && <span>{item.place}</span>}
                        {isCurrent && (
                          <span className="schedule-current-label">Сейчас идёт</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="profile-icon-button profile-delete-button"
                        aria-label={`Удалить ${item.subject}`}
                        onClick={() =>
                          onChange(items.filter((entry) => entry.id !== item.id))
                        }
                      >
                        <i className="bi bi-trash3" aria-hidden="true"></i>
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function RemindersSection({ items, onChange }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState("");
  const calendarPickerRef = useRef(null);
  const [placeholder] = useState(
    () =>
      reminderPlaceholders[
        Math.floor(Math.random() * reminderPlaceholders.length)
      ] ?? "Например, сдать эссе",
  );
  const notificationsSupported = "Notification" in globalThis;
  const [notificationPermission, setNotificationPermission] = useState(() =>
    notificationsSupported ? globalThis.Notification.permission : "unsupported",
  );

  const sortedItems = useMemo(
    () =>
      [...items].sort((left, right) => {
        if (left.completed !== right.completed) return left.completed ? 1 : -1;
        if (!left.date) return 1;
        if (!right.date) return -1;
        return left.date.localeCompare(right.date);
      }),
    [items],
  );

  useEffect(() => {
    if (!notificationsSupported || notificationPermission !== "granted") return undefined;

    const checkReminders = () => {
      const storedKeys = readStoredValue(REMINDER_NOTIFICATIONS_STORAGE_KEY, []);
      const notifiedKeys = new Set(Array.isArray(storedKeys) ? storedKeys : []);
      const now = Date.now();
      let changed = false;

      items.forEach((item) => {
        if (item.completed || !item.date) return;

        const dueAt = new Date(item.date).getTime();
        const notificationKey = `${item.id}:${item.date}`;
        if (Number.isNaN(dueAt) || dueAt > now || notifiedKeys.has(notificationKey)) return;

        new globalThis.Notification("TSITools: напоминание", {
          body: item.title,
          tag: `tsitools-reminder-${item.id}`,
        });
        notifiedKeys.add(notificationKey);
        changed = true;
      });

      if (changed) {
        localStorage.setItem(
          REMINDER_NOTIFICATIONS_STORAGE_KEY,
          JSON.stringify([...notifiedKeys]),
        );
      }
    };

    checkReminders();
    const intervalId = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(intervalId);
  }, [items, notificationPermission, notificationsSupported]);

  const requestNotificationPermission = async () => {
    if (!notificationsSupported) return;
    const permission = await globalThis.Notification.requestPermission();
    setNotificationPermission(permission);
  };

  const notificationButtonLabel = {
    granted: "Уведомления включены",
    denied: "Уведомления запрещены",
    default: "Включить уведомления",
    unsupported: "Уведомления недоступны",
  }[notificationPermission];

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (!normalizedTitle) return;
    const normalizedDate = parseReminderDate(date);

    if (normalizedDate === null) {
      setDateError("Введите дату в формате дд/мм/гггг 00:00.");
      return;
    }

    onChange([
      ...items,
      {
        id: createId(),
        title: normalizedTitle,
        date: normalizedDate,
        completed: false,
      },
    ]);
    setTitle("");
    setDate("");
    setDateError("");
  };

  const toggleReminder = (id) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const selectCalendarDate = (event) => {
    const selectedDate = event.target.value;
    if (!selectedDate) {
      setDate("");
      setDateError("");
      return;
    }

    const [year, month, day] = selectedDate.split("-");
    const timeMatch = date.match(/(?:^|\s)([01]\d|2[0-3]):([0-5]\d)$/);
    const selectedTime = timeMatch ? `${timeMatch[1]}:${timeMatch[2]}` : "00:00";
    setDate(`${day}/${month}/${year} ${selectedTime}`);
    setDateError("");
  };

  const openCalendarPicker = () => {
    const picker = calendarPickerRef.current;
    if (!picker) return;

    if (typeof picker.showPicker === "function") {
      picker.showPicker();
      return;
    }

    picker.focus();
    picker.click();
  };

  return (
    <section className="profile-tool-card">
      <div className="profile-tool-heading">
        <span className="profile-tool-icon" aria-hidden="true">
          <i className="bi bi-bell-fill"></i>
        </span>
        <div>
          <h2>Напоминания</h2>
        </div>
      </div>

      <form className="profile-tool-form reminder-form" onSubmit={handleSubmit}>
        <label>
          <span>Напоминание</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={placeholder}
            required
          />
        </label>
        <label>
          <span>Дата и время</span>
          <span className="reminder-date-control">
            <input
              type="text"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setDateError("");
              }}
              placeholder="дд/мм/гггг 00:00"
              inputMode="numeric"
              aria-describedby={dateError ? "reminder-date-error" : undefined}
              aria-invalid={Boolean(dateError)}
            />
            <button
              type="button"
              className="reminder-calendar-button"
              aria-label="Открыть календарь"
              onClick={openCalendarPicker}
            >
              <i className="bi bi-calendar3" aria-hidden="true"></i>
            </button>
            <input
              ref={calendarPickerRef}
              className="reminder-calendar-picker"
              type="date"
              value={getCalendarDateValue(date)}
              aria-label="Выбрать дату в календаре"
              onChange={selectCalendarDate}
            />
          </span>
        </label>
        {dateError && (
          <p className="profile-form-error reminder-date-error" id="reminder-date-error">
            {dateError}
          </p>
        )}
        <button
          type="button"
          className="profile-notification-button"
          onClick={requestNotificationPermission}
          disabled={notificationPermission !== "default"}
        >
          <i
            className={`bi ${notificationPermission === "granted" ? "bi-bell-fill" : "bi-bell"}`}
            aria-hidden="true"
          ></i>
          {notificationButtonLabel}
        </button>
        <button type="submit" className="profile-add-button">
          <i className="bi bi-plus-lg" aria-hidden="true"></i>
          Добавить
        </button>
      </form>

      {sortedItems.length === 0 ? (
        <div className="profile-empty-state">
          <i className="bi bi-check2-circle" aria-hidden="true"></i>
          <p>У вас пока нет напоминаний.</p>
        </div>
      ) : (
        <div className="reminder-list">
          {sortedItems.map((item) => (
            <div
              className={`reminder-item${item.completed ? " completed" : ""}`}
              key={item.id}
            >
              <button
                type="button"
                className="reminder-check-button"
                aria-label={
                  item.completed
                    ? "Вернуть напоминание"
                    : "Отметить выполненным"
                }
                aria-pressed={item.completed}
                onClick={() => toggleReminder(item.id)}
              >
                <i
                  className={`bi ${item.completed ? "bi-check-circle" : "bi-circle"}`}
                  aria-hidden="true"
                ></i>
              </button>
              <div>
                <strong>{item.title}</strong>
                <time>{formatReminderDate(item.date)}</time>
              </div>
              <button
                type="button"
                className="profile-icon-button profile-delete-button"
                aria-label={`Удалить ${item.title}`}
                onClick={() =>
                  onChange(items.filter((entry) => entry.id !== item.id))
                }
              >
                <i className="bi bi-trash3" aria-hidden="true"></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function DataTransferDialog({ action, onClose, onConfirm }) {
  const [scope, setScope] = useState("all");
  const [includeReminders, setIncludeReminders] = useState(true);
  const isExport = action === "export";

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="profile-transfer-backdrop" onMouseDown={onClose}>
      <section
        className="profile-transfer-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-transfer-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="profile-transfer-heading">
          <span className="profile-tool-icon" aria-hidden="true">
            <i className={`bi ${isExport ? "bi-download" : "bi-upload"}`}></i>
          </span>
          <div>
            <p className="profile-eyebrow">Данные профиля</p>
            <h2 id="profile-transfer-title">
              {isExport ? "Что экспортировать?" : "Что импортировать?"}
            </h2>
          </div>
        </div>

        <fieldset className="profile-transfer-options">
          <legend>Выберите состав данных</legend>
          <label>
            <input
              type="radio"
              name="transfer-scope"
              value="all"
              checked={scope === "all"}
              onChange={(event) => setScope(event.target.value)}
            />
            <span>
              <strong>Весь профиль</strong>
              <small>Настройки профиля и расписание</small>
            </span>
          </label>
          <label>
            <input
              type="radio"
              name="transfer-scope"
              value="schedule"
              checked={scope === "schedule"}
              onChange={(event) => setScope(event.target.value)}
            />
            <span>
              <strong>Только расписание</strong>
              <small>Пары, время и кабинеты</small>
            </span>
          </label>
        </fieldset>

        <label className="profile-transfer-reminders">
          <input
            type="checkbox"
            checked={includeReminders}
            onChange={(event) => setIncludeReminders(event.target.checked)}
          />
          <span>
            {isExport
              ? "Включить напоминания в файл"
              : "Импортировать напоминания из файла"}
          </span>
        </label>

        <div className="profile-transfer-actions">
          <button type="button" className="profile-secondary-button" onClick={onClose}>
            Отмена
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ scope, includeReminders })}
          >
            {isExport ? "Скачать файл" : "Выбрать файл"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(() =>
    readStoredValue(PROFILE_STORAGE_KEY, null),
  );
  const [isEditing, setIsEditing] = useState(false);
  const [schedule, setSchedule] = useState(() =>
    readStoredValue(SCHEDULE_STORAGE_KEY, []),
  );
  const [reminders, setReminders] = useState(() =>
    readStoredValue(REMINDERS_STORAGE_KEY, []),
  );
  const [transferAction, setTransferAction] = useState(null);
  const [transferNotice, setTransferNotice] = useState("");
  const fileInputRef = useRef(null);
  const pendingImportRef = useRef({ scope: "all", includeReminders: true });

  const saveProfile = (nextProfile) => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
    setProfile(nextProfile);
    setIsEditing(false);
  };

  const updateSchedule = (nextSchedule) => {
    localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(nextSchedule));
    setSchedule(nextSchedule);
  };

  const updateReminders = (nextReminders) => {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(nextReminders));
    setReminders(nextReminders);
  };

  const exportData = ({ scope, includeReminders }) => {
    const payload = {
      format: "tsitools-profile",
      version: 1,
      exportedAt: new Date().toISOString(),
      scope,
      schedule,
    };

    if (scope === "all") payload.profile = profile;
    if (includeReminders) payload.reminders = reminders;

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `tsitools-${scope === "all" ? "profile" : "schedule"}-${date}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setTransferAction(null);
    setTransferNotice("Файл экспорта подготовлен.");
  };

  const prepareImport = (options) => {
    pendingImportRef.current = options;
    fileInputRef.current?.click();
    setTransferAction(null);
  };

  const importData = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;

    try {
      const data = JSON.parse(await file.text());
      const { scope, includeReminders } = pendingImportRef.current;
      const importedSchedule = normalizeImportedSchedule(data.schedule);
      const importedProfile =
        scope === "all" ? normalizeImportedProfile(data.profile) : null;
      const hasReminders = Object.prototype.hasOwnProperty.call(data, "reminders");
      const importedReminders =
        includeReminders && hasReminders
          ? normalizeImportedReminders(data.reminders)
          : null;

      if (!importedSchedule) throw new Error("В файле нет корректного расписания.");
      if (scope === "all" && !importedProfile) {
        throw new Error("В файле нет корректных настроек профиля.");
      }
      if (includeReminders && hasReminders && !importedReminders) {
        throw new Error("Не удалось прочитать напоминания.");
      }

      if (importedProfile) {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(importedProfile));
        setProfile(importedProfile);
      }
      updateSchedule(importedSchedule);
      if (importedReminders) updateReminders(importedReminders);

      setIsEditing(false);
      setTransferNotice(
        includeReminders && !hasReminders
          ? "Данные импортированы. В файле не было напоминаний."
          : "Данные успешно импортированы.",
      );
    } catch (error) {
      setTransferNotice(error instanceof Error ? error.message : "Не удалось импортировать файл.");
    }
  };

  const confirmTransfer = (options) => {
    if (transferAction === "export") exportData(options);
    else prepareImport(options);
  };

  return (
    <>
      <meta name="description" content="Личный профиль студента TSITools" />
      <NavBar />
      <main className="content profile-page">
        <input
          ref={fileInputRef}
          className="profile-file-input"
          type="file"
          accept="application/json,.json"
          onChange={importData}
        />
        {!profile || isEditing ? (
          <ProfileSettings
            initialProfile={profile}
            onSave={saveProfile}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <>
            <header className="profile-welcome">
              <div>
                <p className="profile-eyebrow profile-course-summary">
                  {courseLabels[profile.course]} из группы {profile.group}
                </p>
                <h1>{getGreeting(profile.name)}</h1>
              </div>
              <div className="profile-header-actions">
                <button
                  type="button"
                  className="profile-settings-button"
                  onClick={() => setIsEditing(true)}
                >
                  <i className="bi bi-gear-fill" aria-hidden="true"></i>
                  <span>Настройки</span>
                </button>
                <button
                  type="button"
                  className="profile-action-button"
                  onClick={() => setTransferAction("export")}
                >
                  <i className="bi bi-download" aria-hidden="true"></i>
                  <span>Экспорт данных</span>
                </button>
                <button
                  type="button"
                  className="profile-action-button"
                  onClick={() => setTransferAction("import")}
                >
                  <i className="bi bi-upload" aria-hidden="true"></i>
                  <span>Импорт данных</span>
                </button>
              </div>
            </header>

            {transferNotice && (
              <p className="profile-transfer-notice" role="status">
                {transferNotice}
              </p>
            )}

            <div className="profile-tools-grid">
              <ScheduleSection items={schedule} onChange={updateSchedule} />
              <RemindersSection items={reminders} onChange={updateReminders} />
            </div>
          </>
        )}
      </main>
      {transferAction && (
        <DataTransferDialog
          action={transferAction}
          onClose={() => setTransferAction(null)}
          onConfirm={confirmTransfer}
        />
      )}
    </>
  );
}
