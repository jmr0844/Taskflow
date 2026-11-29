const MARK_TASKS_STORAGE_KEY = "tasks";

function markTaskCompleted(event) {
    if (!(event.target instanceof HTMLInputElement) || event.target.type !== "checkbox") {
        return;
    }

    const checkbox = event.target.closest("[data-complete-task-id]");
    if (!checkbox) {
        return;
    }

    const savedTasks = localStorage.getItem(MARK_TASKS_STORAGE_KEY);
    if (savedTasks === null) {
        return;
    }

    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
        throw new TypeError("task not in an array.");
    }

    const task = tasks.find((savedTask) => String(savedTask.id) === checkbox.dataset.completeTaskId);
    if (!task) {
        throw new Error("Task to update was not found.");
    }

    task.completed = checkbox.checked;
    localStorage.setItem(MARK_TASKS_STORAGE_KEY, JSON.stringify(tasks));
    document.dispatchEvent(new CustomEvent("tasks:updated", { detail: tasks }));
}

if (typeof document !== "undefined") {
    document.addEventListener("change", markTaskCompleted);
}

//ANYTHING BELOW THIS LINE IS OPTIONAL AND CAN BE REMOVED IF NOT NEEDED
//WITHOUT ACTUALL HTML AND CSS THIS IS ONLY THING I CAN DO SOME MIGHT NOT NECCESSARY SO CONSIDER ABOUT IT