const fireState = document.getElementById('fire-state');
const taskListUI = document.getElementById('habit-list');
const stored = localStorage.getItem('tasks');
const addForm = document.getElementById('add-habit-form');

let savedTasks = stored ? JSON.parse(stored) : [];
let toggledOptions = new Set();

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(savedTasks));
}

function updateFireState() {
  fireState.checked = savedTasks.length > 0 && toggledOptions.size === savedTasks.length;
}

function createHabitElement(id, text) {
  const habitItem = document.createElement('div');
  habitItem.className = 'habit-item';

  const delCheckbox = document.createElement('input');
  delCheckbox.type = 'checkbox';
  delCheckbox.id = `del-${id}`;
  delCheckbox.className = 'delete-checkbox';
  delCheckbox.hidden = true;

  const habitCheckbox = document.createElement('input');
  habitCheckbox.type = 'checkbox';
  habitCheckbox.id = `habit-${id}`;
  habitCheckbox.className = 'habit-checkbox';
  habitCheckbox.hidden = true;

  habitCheckbox.addEventListener('change', () => {
    if (habitCheckbox.checked) {
      toggledOptions.add(id);
    } else {
      toggledOptions.delete(id);
    }
    updateFireState();
  });

  const btnCheck = document.createElement('label');
  btnCheck.htmlFor = `habit-${id}`;
  btnCheck.className = 'btn-check';
  btnCheck.setAttribute('aria-label', 'Toggle done');

  const habitText = document.createElement('span');
  habitText.className = 'habit-text';
  habitText.textContent = text;

  const btnDelete = document.createElement('label');
  btnDelete.htmlFor = `del-${id}`;
  btnDelete.className = 'btn-delete';
  btnDelete.setAttribute('role', 'button');
  btnDelete.tabIndex = 0;
  btnDelete.textContent = 'DEL';

  habitItem.append(delCheckbox, habitCheckbox, btnCheck, habitText, btnDelete);
  return habitItem;
}

function addNewHabit(text) {
  const newTask = { id: crypto.randomUUID(), task: text };
  savedTasks.push(newTask);
  saveTasks();
  
  const item = createHabitElement(newTask.id, newTask.task);
  taskListUI.append(item);
  updateFireState();
}

savedTasks.forEach(element => {
  const item = createHabitElement(element.id, element.task);
  taskListUI.append(item);
});

addForm.addEventListener('submit', () => {
  if (addForm.elements['habit'].value) {
    addNewHabit(addForm.elements['habit'].value);
  }
});

saveTasks();
updateFireState();
