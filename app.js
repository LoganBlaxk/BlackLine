const STORAGE_KEY = "blackLine.v1";

const state = {
  items: [],
  settings: {
    name: "",
    passcode: "",
    notifications: false,
  },
  filter: "all",
};

const els = {
  appScreen: document.querySelector("#appScreen"),
  lockScreen: document.querySelector("#lockScreen"),
  unlockForm: document.querySelector("#unlockForm"),
  unlockCode: document.querySelector("#unlockCode"),
  unlockError: document.querySelector("#unlockError"),
  todayLabel: document.querySelector("#todayLabel"),
  greeting: document.querySelector("#greeting"),
  doneCount: document.querySelector("#doneCount"),
  leftCount: document.querySelector("#leftCount"),
  progressFill: document.querySelector("#progressFill"),
  itemForm: document.querySelector("#itemForm"),
  itemTitle: document.querySelector("#itemTitle"),
  itemDue: document.querySelector("#itemDue"),
  itemReminder: document.querySelector("#itemReminder"),
  itemList: document.querySelector("#itemList"),
  emptyState: document.querySelector("#emptyState"),
  clearDoneButton: document.querySelector("#clearDoneButton"),
  siteSettingsButton: document.querySelector("#siteSettingsButton"),
  settingsButton: document.querySelector("#settingsButton"),
  settingsPanel: document.querySelector("#settingsPanel"),
  closeSettingsButton: document.querySelector("#closeSettingsButton"),
  settingsForm: document.querySelector("#settingsForm"),
  profileName: document.querySelector("#profileName"),
  profilePasscode: document.querySelector("#profilePasscode"),
  notificationsEnabled: document.querySelector("#notificationsEnabled"),
  tabs: [...document.querySelectorAll(".tab")],
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    state.items = starterItems();
    saveState();
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    state.items = Array.isArray(parsed.items) ? parsed.items : [];
    state.settings = { ...state.settings, ...(parsed.settings || {}) };
    if (state.items.length === 0) {
      state.items = starterItems();
      saveState();
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function starterItems() {
  const now = new Date();
  const todayEvening = new Date(now);
  todayEvening.setHours(18, 0, 0, 0);
  const tomorrowMorning = new Date(now);
  tomorrowMorning.setDate(now.getDate() + 1);
  tomorrowMorning.setHours(9, 0, 0, 0);

  return [
    {
      id: crypto.randomUUID(),
      title: "Set today's top three priorities",
      kind: "task",
      dueAt: "",
      reminderMinutes: 0,
      done: true,
      createdAt: Date.now() - 3000,
      notifiedAt: "",
    },
    {
      id: crypto.randomUUID(),
      title: "Pay phone bill",
      kind: "bill",
      dueAt: todayEvening.toISOString().slice(0, 16),
      reminderMinutes: 60,
      done: false,
      createdAt: Date.now() - 2000,
      notifiedAt: "",
    },
    {
      id: crypto.randomUUID(),
      title: "Review tomorrow's schedule",
      kind: "task",
      dueAt: tomorrowMorning.toISOString().slice(0, 16),
      reminderMinutes: 1440,
      done: false,
      createdAt: Date.now() - 1000,
      notifiedAt: "",
    },
  ];
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ items: state.items, settings: state.settings }),
  );
}

function formatDateTime(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function dueStatus(item) {
  if (!item.dueAt || item.done) return "";
  const due = new Date(item.dueAt).getTime();
  const now = Date.now();
  const diff = due - now;

  if (diff < 0) return "Past due";
  if (diff <= 60 * 60 * 1000) return "Due soon";
  return "";
}

function filteredItems() {
  return state.items
    .filter((item) => {
      if (state.filter === "all") return true;
      if (state.filter === "open") return !item.done;
      return item.kind === state.filter;
    })
    .sort((a, b) => {
      if (a.done !== b.done) return Number(a.done) - Number(b.done);
      if (!a.dueAt && !b.dueAt) return b.createdAt - a.createdAt;
      if (!a.dueAt) return 1;
      if (!b.dueAt) return -1;
      return new Date(a.dueAt) - new Date(b.dueAt);
    });
}

function render() {
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  els.todayLabel.textContent = today;
  els.greeting.textContent = state.settings.name ? `${state.settings.name}'s line` : "Today";

  const total = state.items.length;
  const done = state.items.filter((item) => item.done).length;
  const left = total - done;
  els.doneCount.textContent = done;
  els.leftCount.textContent = left;
  els.progressFill.style.width = total ? `${Math.round((done / total) * 100)}%` : "0%";

  const items = filteredItems();
  els.itemList.innerHTML = "";
  els.emptyState.hidden = items.length > 0;

  for (const item of items) {
    const status = dueStatus(item);
    const row = document.createElement("li");
    row.className = [
      "item-row",
      `is-${item.kind}`,
      item.done ? "is-done" : "",
      status === "Past due" ? "is-overdue" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const check = document.createElement("button");
    check.className = "check-button";
    check.type = "button";
    check.setAttribute("aria-label", item.done ? "Mark incomplete" : "Mark complete");
    check.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>`;
    check.addEventListener("click", () => toggleDone(item.id));

    const content = document.createElement("div");
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = item.title;

    const meta = document.createElement("span");
    meta.className = "item-meta";
    meta.innerHTML = `
      <span class="kind-pill">${item.kind === "bill" ? "Bill" : "Task"}</span>
      <span>${formatDateTime(item.dueAt)}</span>
      ${status ? `<span class="danger">${status}</span>` : ""}
    `;

    content.append(title, meta);

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.setAttribute("aria-label", "Delete item");
    remove.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>`;
    remove.addEventListener("click", () => deleteItem(item.id));

    row.append(check, content, remove);
    els.itemList.append(row);
  }
}

function addItem(event) {
  event.preventDefault();
  const title = els.itemTitle.value.trim();
  if (!title) return;

  const formData = new FormData(els.itemForm);
  state.items.push({
    id: crypto.randomUUID(),
    title,
    kind: formData.get("kind"),
    dueAt: els.itemDue.value || "",
    reminderMinutes: Number(els.itemReminder.value),
    done: false,
    createdAt: Date.now(),
    notifiedAt: "",
  });

  els.itemForm.reset();
  els.itemForm.querySelector('input[value="task"]').checked = true;
  saveState();
  render();
  checkReminders();
}

function toggleDone(id) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  item.done = !item.done;
  saveState();
  render();
}

function deleteItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  saveState();
  render();
}

function clearDone() {
  state.items = state.items.filter((item) => !item.done);
  saveState();
  render();
}

async function requestNotifications() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const permission = await Notification.requestPermission();
  return permission === "granted";
}

async function saveSettings(event) {
  event.preventDefault();
  const wantsNotifications = els.notificationsEnabled.checked;
  const canNotify = wantsNotifications ? await requestNotifications() : false;

  state.settings.name = els.profileName.value.trim();
  state.settings.passcode = els.profilePasscode.value.trim();
  state.settings.notifications = wantsNotifications && canNotify;
  els.notificationsEnabled.checked = state.settings.notifications;

  saveState();
  render();
  closeSettings();
  gateApp();
}

function checkReminders() {
  if (!state.settings.notifications || !("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const now = Date.now();
  for (const item of state.items) {
    if (item.done || !item.dueAt) continue;

    const due = new Date(item.dueAt).getTime();
    const reminderAt = due - item.reminderMinutes * 60 * 1000;
    const notificationKey = `${item.id}:${item.reminderMinutes}:${item.dueAt}`;

    if (now >= reminderAt && item.notifiedAt !== notificationKey) {
      const isPastDue = now > due;
      new Notification(isPastDue ? "Past due" : "Reminder", {
        body: `${item.title} is ${isPastDue ? "past due" : "coming up"}.`,
      });
      item.notifiedAt = notificationKey;
      saveState();
    }
  }
}

function openSettings() {
  els.profileName.value = state.settings.name;
  els.profilePasscode.value = state.settings.passcode;
  els.notificationsEnabled.checked = state.settings.notifications;
  els.settingsPanel.hidden = false;
}

function closeSettings() {
  els.settingsPanel.hidden = true;
}

function gateApp() {
  const needsPasscode = Boolean(state.settings.passcode);
  els.lockScreen.hidden = !needsPasscode;
  els.appScreen.hidden = needsPasscode;
  if (needsPasscode) els.unlockCode.focus();
}

function unlock(event) {
  event.preventDefault();
  if (els.unlockCode.value === state.settings.passcode) {
    els.unlockCode.value = "";
    els.unlockError.textContent = "";
    els.lockScreen.hidden = true;
    els.appScreen.hidden = false;
    return;
  }

  els.unlockError.textContent = "That passcode does not match.";
}

function bindEvents() {
  els.itemForm.addEventListener("submit", addItem);
  els.clearDoneButton.addEventListener("click", clearDone);
  els.siteSettingsButton?.addEventListener("click", openSettings);
  els.settingsButton.addEventListener("click", openSettings);
  els.closeSettingsButton.addEventListener("click", closeSettings);
  els.settingsPanel.addEventListener("click", (event) => {
    if (event.target === els.settingsPanel) closeSettings();
  });
  els.settingsForm.addEventListener("submit", saveSettings);
  els.unlockForm.addEventListener("submit", unlock);

  for (const tab of els.tabs) {
    tab.addEventListener("click", () => {
      state.filter = tab.dataset.filter;
      els.tabs.forEach((entry) => entry.classList.toggle("is-active", entry === tab));
      render();
    });
  }
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js").catch(() => {});
}

loadState();
bindEvents();
render();
gateApp();
setInterval(checkReminders, 30 * 1000);
