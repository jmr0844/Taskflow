//NOTES SAME AS ADD.JS
const DELETE_TASKS_STORAGE_KEY = "tasks";

function deleteTask(taskId) {
    if (!taskId) {
        return;
    }

    const savedTasks = localStorage.getItem(DELETE_TASKS_STORAGE_KEY);
    if (savedTasks === null) {
        return;
    }

    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
        throw new TypeError("Saved tasks doesn't in an array.");
    }

    const updatedTasks = tasks.filter((task) => String(task.id) !== taskId);
    if (updatedTasks.length === tasks.length) {
        return;
    }

    localStorage.setItem(DELETE_TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    document.dispatchEvent(new CustomEvent("tasks:updated", { detail: updatedTasks }));
}

function TaskDelete(event) { //this is for button
    if (!(event.target instanceof Element)) {
        return;
    }

    const deleteButton = event.target.closest("[data-delete-task-id]");
    if (deleteButton) {
        deleteTask(deleteButton.dataset.deleteTaskId);
    }
}

if (typeof document !== "undefined") {
    document.addEventListener("click", handleTaskDelete);
}

//ANYTHING BELOW THIS LINE IS OPTIONAL AND CAN BE REMOVED IF NOT NEEDED
//WITHOUT ACTUALL HTML AND CSS THIS IS ONLY THING I CAN DO SOME MIGHT NOT NECCESSARY SO CONSIDER ABOUT IT