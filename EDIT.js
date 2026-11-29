//NOTES SAME AS ADD.JS
//ADD TASK SELECTOR FROM ADD.JS
const EDIT_TASKS_STORAGE_KEY = "tasks";

function getTasksForEditing() {
    const savedTasks = localStorage.getItem(EDIT_TASKS_STORAGE_KEY);
    if (savedTasks === null) {
        return [];
    }

    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
        throw new TypeError("task not in array.");
    }
    return tasks;
}

function getEditFormFields(form) {
    const fields = {
        title: form.querySelector(TASK_SELECTORS.title),
        description: form.querySelector(TASK_SELECTORS.description),
        dueDate: form.querySelector(TASK_SELECTORS.dueDate)
    };

    if (!fields.title || !fields.description || !fields.dueDate) {
        throw new Error("Task doesn't have enough information.");
    }
    return fields;
}

function startTaskEdit(event) { //this add button
    if (!(event.target instanceof Element)) {
        return;
    }

    const editButton = event.target.closest("[data-edit-task-id]");
    if (!editButton) {
        return;
    }

    const taskId = editButton.dataset.editTaskId;
    const task = getTasksForEditing().find((savedTask) => String(savedTask.id) === taskId);
    if (!task) {
        throw new Error("Task to edit was not found."); //if task not availible
    }

    const form = document.querySelector(TASK_SELECTORS.form);
    if (!form) {
        throw new Error("Task form was not found.");
    }

    const fields = getEditFormFields(form);
    fields.title.value = task.title;
    fields.description.value = task.description || "";
    fields.dueDate.value = task.dueDate;
    fields.title.setCustomValidity("");
    fields.dueDate.setCustomValidity("");
    form.dataset.editingTaskId = taskId;
}

function saveEditedTask(event) { //this should be for button
    const form = event.currentTarget;
    const taskId = form.dataset.editingTaskId;
    if (!taskId) {
        return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    const fields = getEditFormFields(form);
    const title = fields.title.value.trim();
    const dueDate = fields.dueDate.value;

    if (!title || !dueDate) {
        fields.title.setCustomValidity(title ? "" : "Enter a task title.");
        fields.dueDate.setCustomValidity(dueDate ? "" : "Choose a due date.");
        form.reportValidity();
        return;
    }

    const tasks = getTasksForEditing();
    const taskIndex = tasks.findIndex((task) => String(task.id) === taskId);
    if (taskIndex === -1) {
        throw new Error("Task to edit was not found.");
    }

    tasks[taskIndex] = {
        ...tasks[taskIndex],
        title,
        description: fields.description.value.trim(),
        dueDate
    };

    localStorage.setItem(EDIT_TASKS_STORAGE_KEY, JSON.stringify(tasks));
    document.dispatchEvent(new CustomEvent("tasks:updated", { detail: tasks }));
    form.reset();
    delete form.dataset.editingTaskId;
}

function initializeTaskEditing() {
    const form = document.querySelector(TASK_SELECTORS.form);
    if (form) {
        form.addEventListener("submit", saveEditedTask, true);
    }
}

if (typeof document !== "undefined") {
    document.addEventListener("click", startTaskEdit);
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeTaskEditing);
    } else {
        initializeTaskEditing();
    }
}

//ANYTHING BELOW THIS LINE IS OPTIONAL AND CAN BE REMOVED IF NOT NEEDED
//WITHOUT ACTUALL HTML AND CSS THIS IS ONLY THING I CAN DO SOME MIGHT NOT NECCESSARY SO CONSIDER ABOUT IT