//THIS IS VIBE CODE SO CHANGE VARIABLES BELOW TO MATCH YOUR HTML ELEMENTS
//IF ANY FUNCTION THAT IS FOR BUTTON JUST ADD CLICK EVENT LISTENER
const TASKS_STORAGE_KEY = "tasks";
const TASK_SELECTORS = { //replace all below with variable name to match html
    form: "#task-form",
    list: "#task-list",
    title: '[name="title"]',
    description: '[name="description"]',
    dueDate: '[name="dueDate"]'
};

function getTasks() { //get the task from local storage
    const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
    if (savedTasks === null) {
        return [];
    }

    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) { //debug
        throw new TypeError("Saved tasks have to be in an array.");
    }
    return tasks;
}

function createTaskId(tasks) { //create task id
    let id;
    do {
        id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    } while (tasks.some((task) => task.id === id));
    return id;
}

function renderTasks(tasks) { //display tasks
    const taskList = document.querySelector(TASK_SELECTORS.list);
    if (!taskList) {
        return;
    }

    taskList.replaceChildren();
    tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "task";
        item.dataset.taskId = task.id;
        const isCompleted = Boolean(task.completed);

        const completionLabel = document.createElement("label");
        const completionCheckbox = document.createElement("input");
        completionCheckbox.type = "checkbox";
        completionCheckbox.checked = isCompleted;
        completionCheckbox.dataset.completeTaskId = task.id;
        completionCheckbox.setAttribute("aria-label", `Mark ${task.title} as completed`);
        completionLabel.appendChild(completionCheckbox);
        completionLabel.appendChild(document.createTextNode(" Completed"));
        item.appendChild(completionLabel);

        const title = document.createElement("h3");
        title.textContent = task.title;
        title.style.textDecoration = isCompleted ? "line-through" : ""; //this will make a dash on complete task when user click on it as complete
        item.appendChild(title);

        if (task.description) {
            const description = document.createElement("p");
            description.textContent = task.description;
            description.style.textDecoration = isCompleted ? "line-through" : "";
            item.appendChild(description);
        }

        const details = document.createElement("p");
        details.textContent = `Due: ${task.dueDate}`;
        details.style.textDecoration = isCompleted ? "line-through" : "";
        item.appendChild(details);

        const deadlineStatus = document.createElement("p");
        deadlineStatus.className = "task-deadline-status";
        deadlineStatus.dataset.deadlineStatus = "";
        item.appendChild(deadlineStatus);

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.dataset.editTaskId = task.id;
        item.appendChild(editButton);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.deleteTaskId = task.id;
        item.appendChild(deleteButton);

        taskList.appendChild(item);
    });
}

function addTask(event) { //add function, add click event listener and variable to the add button if needed
    if (event) {
        event.preventDefault();
    }

    const form = event && event.currentTarget
        ? event.currentTarget : document.querySelector(TASK_SELECTORS.form);
    if (!form) {
        throw new Error("Task not found."); //debug if task not found
    }

    const titleInput = form.querySelector(TASK_SELECTORS.title);
    const descriptionInput = form.querySelector(TASK_SELECTORS.description);
    const dueDateInput = form.querySelector(TASK_SELECTORS.dueDate);
    if (!titleInput || !descriptionInput || !dueDateInput) {
        throw new Error("Task doesn't have all required fields.");
    }

    const title = titleInput.value.trim();
    const dueDate = dueDateInput.value;
    if (!title || !dueDate) {
        titleInput.setCustomValidity(title ? "" : "Enter a task title.");
        dueDateInput.setCustomValidity(dueDate ? "" : "Choose a due date.");
        form.reportValidity();
        return;
    }

    titleInput.setCustomValidity("");
    dueDateInput.setCustomValidity("");

    const tasks = getTasks();
    const task = {
        id: createTaskId(tasks),
        title,
        description: descriptionInput.value.trim(),
        dueDate
    };

    tasks.push(task);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    document.dispatchEvent(new CustomEvent("tasks:updated", { detail: tasks }));
    form.reset();
}

function initializeTasks() { //initialize tasks
    const form = document.querySelector(TASK_SELECTORS.form);
    if (form && !document.querySelector(TASK_SELECTORS.list)) {
        const taskList = document.createElement("ul");
        taskList.id = "task-list";
        form.insertAdjacentElement("afterend", taskList);
    }

    const tasks = getTasks();
    renderTasks(tasks);

    if (form) {
        form.addEventListener("submit", addTask);
    }

    document.addEventListener("tasks:updated", (event) => {
        renderTasks(event.detail);
        document.dispatchEvent(new CustomEvent("tasks:rendered"));
    });
}

if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeTasks);
    } else {
        initializeTasks();
    }
}

//ANYTHING BELOW THIS LINE IS OPTIONAL AND CAN BE REMOVED IF NOT NEEDED
//WITHOUT ACTUALL HTML AND CSS THIS IS ONLY THING I CAN DO SOME MIGHT NOT NECCESSARY SO CONSIDER ABOUT IT