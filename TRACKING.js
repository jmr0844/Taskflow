const TRACKING_TASKS_STORAGE_KEY = "tasks";
const TRACKING_REFRESH_INTERVAL_MS = 60 * 1000; //auto refesh to tracking real time

function getTaskDeadlineStatus(task, currentDate) {
    if (task.completed) {
        return { label: "Completed", className: "task-deadline-status--completed" };
    }

    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(task.dueDate || "");
    if (!dateParts) { //avoid unknow due date
        return { label: "Invalid due date", className: "task-deadline-status--invalid" };
    }

    const year = Number(dateParts[1]);
    const month = Number(dateParts[2]);
    const day = Number(dateParts[3]);
    const dueDateUtc = Date.UTC(year, month - 1, day); //the js set janurary as a 0 so have to minus 1
    const parsedDueDate = new Date(dueDateUtc);
    if (
        parsedDueDate.getUTCFullYear() !== year ||
        parsedDueDate.getUTCMonth() !== month - 1 ||
        parsedDueDate.getUTCDate() !== day
    ) {
        return { label: "Invalid due date", className: "task-deadline-status--invalid" };
    }

    const today = currentDate || new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const daysUntilDue = Math.round((dueDateUtc - todayUtc) / 86400000);

    if (daysUntilDue < 0) {
        const daysOverdue = Math.abs(daysUntilDue);
        return {
            label: `Overdue by ${daysOverdue} day${daysOverdue === 1 ? "" : "s"}`,
            className: "task-deadline-status--overdue"
        };
    }
    if (daysUntilDue === 0) {
        return { label: "Due today", className: "task-deadline-status--today" };
    }
    if (daysUntilDue === 1) {
        return { label: "Due tomorrow", className: "task-deadline-status--upcoming" };
    }
    return {
        label: `Due in ${daysUntilDue} days`,
        className: "task-deadline-status--upcoming"
    };
}

function updateTaskDeadlineStatuses() {
    const taskList = document.querySelector(TASK_SELECTORS.list);
    if (!taskList) {
        return;
    }

    const savedTasks = localStorage.getItem(TRACKING_TASKS_STORAGE_KEY);
    const tasks = savedTasks === null ? [] : JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
        throw new TypeError("task not in an array.");
    }

    taskList.querySelectorAll("[data-task-id]").forEach((item) => {
        const task = tasks.find((savedTask) => String(savedTask.id) === item.dataset.taskId);
        if (!task) {
            return;
        }

        let statusElement = item.querySelector("[data-deadline-status]");
        if (!statusElement) {
            statusElement = document.createElement("p");
            statusElement.dataset.deadlineStatus = "";
            item.appendChild(statusElement);
        }

        const status = getTaskDeadlineStatus(task);
        statusElement.className = `task-deadline-status ${status.className}`;
        statusElement.textContent = status.label;
    });
}

function initializeDeadlineTracking() {
    updateTaskDeadlineStatuses();
    window.setInterval(updateTaskDeadlineStatuses, TRACKING_REFRESH_INTERVAL_MS);
}

if (typeof document !== "undefined") {
    document.addEventListener("tasks:rendered", updateTaskDeadlineStatuses);
    document.addEventListener("visibilitychange", updateTaskDeadlineStatuses);
    window.addEventListener("focus", updateTaskDeadlineStatuses);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeDeadlineTracking);
    } else {
        initializeDeadlineTracking();
    }
}

//ANYTHING BELOW THIS LINE IS OPTIONAL AND CAN BE REMOVED IF NOT NEEDED
//WITHOUT ACTUALL HTML AND CSS THIS IS ONLY THING I CAN DO SOME MIGHT NOT NECCESSARY SO CONSIDER ABOUT IT