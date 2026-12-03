const fireState = document.getElementById('fire-state');
const taskListUI = document.getElementById('habit-list');
const addForm = document.getElementById('add-habit-form');
const streakText = document.getElementById('streak-id');

const stored = localStorage.getItem('tasks');
let streak = parseInt(localStorage.getItem('streak'), 10) || 0;
let lastCompletedDate = localStorage.getItem('lastCompletedDate') || null;
let lastResetDate = localStorage.getItem('lastResetDate') || getTodayString();

let savedTasks = stored
  ? JSON.parse(stored)
  : [{ id: crypto.randomUUID(), task: 'Add a new task', completed: false }];

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(savedTasks));
}

function getTodayString() {
  return new Date().toLocaleDateString('en-CA');
}

function getYesterdayString() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toLocaleDateString('en-CA');
}

function renderStreak() {
  streakText.textContent = `${streak} DAY STREAK`;
}

function checkStreakValidity() {
  const today = getTodayString();
  const yesterday = getYesterdayString();

  if (
    lastCompletedDate &&
    lastCompletedDate !== today &&
    lastCompletedDate !== yesterday
  ) {
    streak = 0;
    localStorage.setItem('streak', streak);
    renderStreak();
  }
}

function checkAndResetAtMidnight() {
  const today = getTodayString();

  if (lastResetDate !== today) {
    savedTasks.forEach((task) => {
      task.completed = false;
    });
    saveTasks();

    document.querySelectorAll('.habit-checkbox').forEach((checkbox) => {
      checkbox.checked = false;
    });

    lastResetDate = today;
    localStorage.setItem('lastResetDate', today);

    fireState.checked = false;
  }

  checkStreakValidity();
}

function scheduleMidnightReset() {
  const now = new Date();
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const msUntilMidnight = midnight.getTime() - now.getTime();

  setTimeout(() => {
    checkAndResetAtMidnight();
    scheduleMidnightReset();
  }, msUntilMidnight);
}

function updateFireState() {
  const allCompleted =
    savedTasks.length > 0 && savedTasks.every((item) => item.completed);
  fireState.checked = allCompleted;
  const today = getTodayString();

  if (allCompleted) {
    if (lastCompletedDate !== today) {
      streak += 1;
      lastCompletedDate = today;
      localStorage.setItem('streak', streak);
      localStorage.setItem('lastCompletedDate', today);
      renderStreak();
    }
  } else if (lastCompletedDate === today) {
    streak = Math.max(0, streak - 1);
    lastCompletedDate = streak > 0 ? getYesterdayString() : null;
    localStorage.setItem('streak', streak);
    if (lastCompletedDate) {
      localStorage.setItem('lastCompletedDate', lastCompletedDate);
    } else {
      localStorage.removeItem('lastCompletedDate');
    }
    renderStreak();
  }
}

function createHabitElement(taskObj) {
  const { id, task, completed } = taskObj;
  const habitItem = document.createElement('div');
  habitItem.className = 'habit-item';

  const delCheckbox = document.createElement('input');
  delCheckbox.type = 'checkbox';
  delCheckbox.id = `del-${id}`;
  delCheckbox.className = 'delete-checkbox';
  delCheckbox.hidden = true;
  delCheckbox.addEventListener('change', () => {
    if (delCheckbox.checked) {
      habitItem.remove();
      savedTasks = savedTasks.filter((item) => item.id !== id);
      saveTasks();
      updateFireState();
    }
  });

  const habitCheckbox = document.createElement('input');
  habitCheckbox.type = 'checkbox';
  habitCheckbox.id = `habit-${id}`;
  habitCheckbox.className = 'habit-checkbox';
  habitCheckbox.checked = Boolean(completed);
  habitCheckbox.hidden = true;
  habitCheckbox.addEventListener('change', () => {
    const target = savedTasks.find((item) => item.id === id);
    if (target) {
      target.completed = habitCheckbox.checked;
      saveTasks();
      updateFireState();
    }
  });

  const btnCheck = document.createElement('label');
  btnCheck.htmlFor = `habit-${id}`;
  btnCheck.className = 'btn-check';
  btnCheck.setAttribute('aria-label', 'Toggle done');

  const habitText = document.createElement('span');
  habitText.className = 'habit-text';
  habitText.textContent = task;

  const btnDelete = document.createElement('label');
  btnDelete.htmlFor = `del-${id}`;
  btnDelete.className = 'btn-delete';
  btnDelete.setAttribute('role', 'button');
  btnDelete.tabIndex = 0;
  btnDelete.textContent = 'DEL';
  btnDelete.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      delCheckbox.click();
    }
  });

  habitItem.append(delCheckbox, habitCheckbox, btnCheck, habitText, btnDelete);
  return habitItem;
}

function addNewHabit(text) {
  const newTask = { id: crypto.randomUUID(), task: text, completed: false };
  savedTasks.push(newTask);
  saveTasks();
  taskListUI.append(createHabitElement(newTask));
  updateFireState();
}

addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = addForm.elements['habit'];
  const trimmedValue = input.value.trim();
  if (trimmedValue) {
    addNewHabit(trimmedValue);
    input.value = '';
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    checkAndResetAtMidnight();
  }
});

localStorage.setItem('lastResetDate', lastResetDate);
checkAndResetAtMidnight();

savedTasks.forEach((taskObj) => {
  taskListUI.append(createHabitElement(taskObj));
});

renderStreak();
saveTasks();
updateFireState();
scheduleMidnightReset();
