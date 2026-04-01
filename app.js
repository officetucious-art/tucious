const STORAGE_KEY = "flowforge-board-v1";

const columns = [
  {
    id: "backlog",
    label: "Backlog",
    kicker: "Capture",
    description: "Ideas, incoming requests, and work waiting for prioritization.",
  },
  {
    id: "progress",
    label: "In progress",
    kicker: "Execute",
    description: "Active work the team is currently building, coordinating, or fixing.",
  },
  {
    id: "review",
    label: "Review",
    kicker: "Approve",
    description: "Tasks awaiting QA, stakeholder approval, or final polish.",
  },
  {
    id: "done",
    label: "Done",
    kicker: "Ship",
    description: "Completed work with a clear owner and finished outcome.",
  },
];

const sampleTasks = [
  {
    id: crypto.randomUUID(),
    title: "Launch onboarding redesign",
    description:
      "Ship the new first-run journey for enterprise admins and align support documentation before release.",
    assignee: "Priya",
    dueDate: getDateOffset(2),
    priority: "High",
    status: "progress",
    tag: "Product",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Audit Q2 hiring plan",
    description:
      "Review open requisitions, decide role sequencing, and prepare the leadership readout for Friday.",
    assignee: "Marcus",
    dueDate: getDateOffset(4),
    priority: "Medium",
    status: "backlog",
    tag: "Operations",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Fix billing export mismatches",
    description:
      "Reconcile the invoice CSV totals for finance before the monthly close and flag any customer impact.",
    assignee: "Anika",
    dueDate: getDateOffset(1),
    priority: "High",
    status: "review",
    tag: "Finance",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Refresh sales enablement deck",
    description:
      "Update pricing slides, competitive proof points, and customer stories for the April kickoff.",
    assignee: "Jordan",
    dueDate: getDateOffset(6),
    priority: "Low",
    status: "backlog",
    tag: "Sales",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Approve security questionnaire bank",
    description:
      "Consolidate legal and security answers into a reusable library for faster enterprise deals.",
    assignee: "Riya",
    dueDate: getDateOffset(3),
    priority: "Medium",
    status: "progress",
    tag: "Security",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Close partner campaign assets",
    description:
      "Finalize ad copy, landing page notes, and handoff files for the co-marketing launch window.",
    assignee: "Leo",
    dueDate: getDateOffset(-1),
    priority: "High",
    status: "done",
    tag: "Marketing",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Review mobile crash triage",
    description:
      "Confirm the fix covers the top three app crashes and prepare the release note summary for support.",
    assignee: "Nina",
    dueDate: getDateOffset(5),
    priority: "High",
    status: "review",
    tag: "Engineering",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Document customer success playbooks",
    description:
      "Capture escalation paths, renewal risk signals, and quarterly business review templates.",
    assignee: "Sam",
    dueDate: getDateOffset(8),
    priority: "Low",
    status: "done",
    tag: "Customer Success",
    createdAt: new Date().toISOString(),
  },
];

const elements = {
  form: document.querySelector("#task-form"),
  title: document.querySelector("#task-title"),
  description: document.querySelector("#task-description"),
  assignee: document.querySelector("#task-assignee"),
  dueDate: document.querySelector("#task-date"),
  priority: document.querySelector("#task-priority"),
  status: document.querySelector("#task-status"),
  tag: document.querySelector("#task-tag"),
  statusText: document.querySelector("#form-status"),
  board: document.querySelector("#board-columns"),
  columnTemplate: document.querySelector("#column-template"),
  taskTemplate: document.querySelector("#task-card-template"),
  summary: document.querySelector("#board-summary"),
  searchInput: document.querySelector("#search-input"),
  priorityFilter: document.querySelector("#priority-filter"),
  assigneeFilter: document.querySelector("#assignee-filter"),
  clearFiltersButton: document.querySelector("#clear-filters-button"),
  clearFormButton: document.querySelector("#clear-form-button"),
  exportButton: document.querySelector("#export-button"),
  seedButton: document.querySelector("#seed-button"),
  workloadList: document.querySelector("#workload-list"),
  metricTotal: document.querySelector("#metric-total"),
  metricActive: document.querySelector("#metric-active"),
  metricBlocked: document.querySelector("#metric-blocked"),
  metricDone: document.querySelector("#metric-done"),
  completionPill: document.querySelector("#completion-pill"),
  heroNote: document.querySelector("#hero-note"),
  dialog: document.querySelector("#task-dialog"),
  dialogTitle: document.querySelector("#dialog-title"),
  dialogDescription: document.querySelector("#dialog-description"),
  dialogAssignee: document.querySelector("#dialog-assignee"),
  dialogPriority: document.querySelector("#dialog-priority"),
  dialogDate: document.querySelector("#dialog-date"),
  dialogTag: document.querySelector("#dialog-tag"),
  dialogStatus: document.querySelector("#dialog-status"),
};

const filters = {
  search: "",
  priority: "all",
  assignee: "all",
};

let tasks = loadTasks();
let draggedTaskId = null;

render();
bindEvents();

function bindEvents() {
  elements.form.addEventListener("submit", handleTaskCreate);

  elements.searchInput.addEventListener("input", (event) => {
    filters.search = event.target.value.trim().toLowerCase();
    renderBoard();
  });

  elements.priorityFilter.addEventListener("change", (event) => {
    filters.priority = event.target.value;
    renderBoard();
  });

  elements.assigneeFilter.addEventListener("change", (event) => {
    filters.assignee = event.target.value;
    renderBoard();
  });

  elements.clearFiltersButton.addEventListener("click", () => {
    filters.search = "";
    filters.priority = "all";
    filters.assignee = "all";
    elements.searchInput.value = "";
    elements.priorityFilter.value = "all";
    elements.assigneeFilter.value = "all";
    renderBoard();
    updateStatus("Filters cleared. You are looking at the whole board again.");
  });

  elements.clearFormButton.addEventListener("click", () => {
    elements.form.reset();
    elements.priority.value = "Medium";
    elements.status.value = "backlog";
    updateStatus("Task composer cleared.");
  });

  elements.exportButton.addEventListener("click", exportBoard);

  elements.seedButton.addEventListener("click", () => {
    tasks = cloneTasks(sampleTasks);
    persistTasks();
    render();
    updateStatus("Sample company board restored.");
  });

  elements.dialog.addEventListener("click", (event) => {
    const dialogRect = elements.dialog.getBoundingClientRect();
    const clickedInDialog =
      event.clientX >= dialogRect.left &&
      event.clientX <= dialogRect.right &&
      event.clientY >= dialogRect.top &&
      event.clientY <= dialogRect.bottom;

    if (!clickedInDialog) {
      elements.dialog.close();
    }
  });
}

function handleTaskCreate(event) {
  event.preventDefault();

  const title = elements.title.value.trim();

  if (!title) {
    updateStatus("Add a title before creating a task.");
    elements.title.focus();
    return;
  }

  const task = {
    id: crypto.randomUUID(),
    title,
    description: elements.description.value.trim(),
    assignee: elements.assignee.value.trim() || "Unassigned",
    dueDate: elements.dueDate.value || "",
    priority: elements.priority.value,
    status: elements.status.value,
    tag: elements.tag.value.trim() || "General",
    createdAt: new Date().toISOString(),
  };

  tasks = [task, ...tasks];
  persistTasks();
  elements.form.reset();
  elements.priority.value = "Medium";
  elements.status.value = "backlog";
  render();
  updateStatus(`Task created: ${task.title}.`);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTasks));
      return cloneTasks(sampleTasks);
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : cloneTasks(sampleTasks);
  } catch (error) {
    console.error("Could not load saved board state.", error);
    return cloneTasks(sampleTasks);
  }
}

function persistTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  populateAssigneeFilter();
  renderBoard();
  renderMetrics();
  renderWorkload();
}

function renderBoard() {
  const visibleTasks = getVisibleTasks();

  elements.board.replaceChildren();

  columns.forEach((column) => {
    const fragment = elements.columnTemplate.content.cloneNode(true);
    const columnElement = fragment.querySelector(".board-column");
    const kicker = fragment.querySelector(".column-kicker");
    const title = fragment.querySelector(".column-title");
    const description = fragment.querySelector(".column-description");
    const count = fragment.querySelector(".column-count");
    const cardList = fragment.querySelector(".card-list");

    columnElement.dataset.columnId = column.id;
    kicker.textContent = column.kicker;
    title.textContent = column.label;
    description.textContent = column.description;

    const columnTasks = visibleTasks.filter((task) => task.status === column.id);
    count.textContent = `${columnTasks.length} card${columnTasks.length === 1 ? "" : "s"}`;

    addColumnDropHandlers(columnElement, column.id);

    if (!columnTasks.length) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-column";
      emptyMessage.textContent = "No tasks match here right now.";
      cardList.appendChild(emptyMessage);
    } else {
      columnTasks.forEach((task) => {
        cardList.appendChild(createTaskCard(task));
      });
    }

    elements.board.appendChild(fragment);
  });

  elements.summary.textContent = buildBoardSummary(visibleTasks);
}

function createTaskCard(task) {
  const fragment = elements.taskTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".task-card");
  const priorityChip = fragment.querySelector(".priority-chip");
  const tagChip = fragment.querySelector(".tag-chip");
  const title = fragment.querySelector(".task-title");
  const description = fragment.querySelector(".task-description");
  const assignee = fragment.querySelector(".task-assignee");
  const date = fragment.querySelector(".task-date");
  const statusSelect = fragment.querySelector(".status-select");
  const deleteButton = fragment.querySelector(".delete-button");
  const detailsButton = fragment.querySelector(".card-action");

  card.dataset.taskId = task.id;
  priorityChip.textContent = task.priority;
  priorityChip.dataset.priority = task.priority;
  tagChip.textContent = task.tag || "General";
  title.textContent = task.title;
  description.textContent =
    task.description || "No description added yet. Open details to add more context later.";
  assignee.textContent = task.assignee || "Unassigned";
  date.textContent = formatDate(task.dueDate);
  statusSelect.value = task.status;

  card.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    draggedTaskId = null;
    card.classList.remove("dragging");
    document.querySelectorAll(".board-column").forEach((columnElement) => {
      columnElement.classList.remove("drag-target");
    });
  });

  statusSelect.addEventListener("change", (event) => {
    moveTask(task.id, event.target.value);
  });

  deleteButton.addEventListener("click", () => {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    persistTasks();
    render();
    updateStatus(`Deleted task: ${task.title}.`);
  });

  detailsButton.addEventListener("click", () => {
    openTaskDialog(task);
  });

  return fragment;
}

function addColumnDropHandlers(columnElement, statusId) {
  columnElement.addEventListener("dragover", (event) => {
    event.preventDefault();
    columnElement.classList.add("drag-target");
  });

  columnElement.addEventListener("dragleave", (event) => {
    if (!columnElement.contains(event.relatedTarget)) {
      columnElement.classList.remove("drag-target");
    }
  });

  columnElement.addEventListener("drop", (event) => {
    event.preventDefault();
    columnElement.classList.remove("drag-target");

    if (!draggedTaskId) {
      return;
    }

    moveTask(draggedTaskId, statusId);
  });
}

function moveTask(taskId, nextStatus) {
  const task = tasks.find((entry) => entry.id === taskId);

  if (!task || task.status === nextStatus) {
    renderBoard();
    return;
  }

  task.status = nextStatus;
  persistTasks();
  render();

  const column = columns.find((entry) => entry.id === nextStatus);
  updateStatus(`Moved "${task.title}" to ${column.label}.`);
}

function populateAssigneeFilter() {
  const assignees = [...new Set(tasks.map((task) => task.assignee || "Unassigned"))].sort();
  const currentValue = filters.assignee;

  elements.assigneeFilter.replaceChildren();
  elements.assigneeFilter.appendChild(createOption("all", "All owners"));

  assignees.forEach((assignee) => {
    elements.assigneeFilter.appendChild(createOption(assignee, assignee));
  });

  if (assignees.includes(currentValue) || currentValue === "all") {
    elements.assigneeFilter.value = currentValue;
  } else {
    filters.assignee = "all";
    elements.assigneeFilter.value = "all";
  }
}

function renderMetrics() {
  const total = tasks.length;
  const inProgress = tasks.filter((task) => task.status === "progress").length;
  const blocked = tasks.filter((task) => isTaskBlocked(task)).length;
  const done = tasks.filter((task) => task.status === "done").length;
  const completionRate = total ? Math.round((done / total) * 100) : 0;

  elements.metricTotal.textContent = total;
  elements.metricActive.textContent = inProgress;
  elements.metricBlocked.textContent = blocked;
  elements.metricDone.textContent = done;
  elements.completionPill.textContent = `${completionRate}% shipped`;
  elements.heroNote.textContent = buildHeroNote(total, blocked, done);
}

function renderWorkload() {
  const counts = tasks.reduce((accumulator, task) => {
    const name = task.assignee || "Unassigned";
    accumulator[name] = (accumulator[name] || 0) + 1;
    return accumulator;
  }, {});

  const entries = Object.entries(counts).sort((left, right) => right[1] - left[1]);
  const maxCount = entries[0]?.[1] || 1;

  elements.workloadList.replaceChildren();

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-workload";
    empty.textContent = "Assign work to see workload distribution here.";
    elements.workloadList.appendChild(empty);
    return;
  }

  entries.forEach(([name, count]) => {
    const row = document.createElement("article");
    row.className = "workload-row";

    const head = document.createElement("div");
    head.className = "workload-head";

    const owner = document.createElement("strong");
    owner.textContent = name;

    const summary = document.createElement("span");
    summary.textContent = `${count} task${count === 1 ? "" : "s"}`;

    const bar = document.createElement("div");
    bar.className = "workload-bar";

    const fill = document.createElement("i");
    fill.style.width = `${Math.max((count / maxCount) * 100, 12)}%`;

    head.append(owner, summary);
    bar.appendChild(fill);
    row.append(head, bar);
    elements.workloadList.appendChild(row);
  });
}

function getVisibleTasks() {
  return tasks.filter((task) => {
    const matchesSearch =
      !filters.search ||
      [task.title, task.description, task.assignee, task.tag].some((value) =>
        (value || "").toLowerCase().includes(filters.search)
      );

    const matchesPriority =
      filters.priority === "all" || task.priority === filters.priority;

    const matchesAssignee =
      filters.assignee === "all" || (task.assignee || "Unassigned") === filters.assignee;

    return matchesSearch && matchesPriority && matchesAssignee;
  });
}

function buildBoardSummary(visibleTasks) {
  const total = visibleTasks.length;
  const done = visibleTasks.filter((task) => task.status === "done").length;
  const urgent = visibleTasks.filter((task) => task.priority === "High").length;

  return `${total} task${total === 1 ? "" : "s"} visible, ${urgent} high priority, ${done} completed. Drag cards between columns or change status from the card itself.`;
}

function buildHeroNote(total, blocked, done) {
  if (!total) {
    return "Your board is empty. Start by adding the first company task.";
  }

  if (blocked > 0) {
    return `${blocked} task${blocked === 1 ? "" : "s"} need attention because the due date has passed and they are not done yet.`;
  }

  return `${done} completed task${done === 1 ? "" : "s"} are already shipped, and the remaining work is tracking cleanly across the board.`;
}

function isTaskBlocked(task) {
  if (!task.dueDate || task.status === "done") {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(`${task.dueDate}T00:00:00`);
  return dueDate < today;
}

function openTaskDialog(task) {
  elements.dialogTitle.textContent = task.title;
  elements.dialogDescription.textContent =
    task.description || "No description added for this task yet.";
  elements.dialogAssignee.textContent = task.assignee || "Unassigned";
  elements.dialogPriority.textContent = task.priority;
  elements.dialogDate.textContent = formatDate(task.dueDate);
  elements.dialogTag.textContent = task.tag || "General";
  elements.dialogStatus.textContent =
    columns.find((column) => column.id === task.status)?.label || "Unknown";
  elements.dialog.showModal();
}

function exportBoard() {
  if (!tasks.length) {
    updateStatus("There are no tasks to export yet.");
    return;
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    company: "FlowForge",
    tasks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = downloadUrl;
  link.download = "flowforge-board.json";
  link.click();
  URL.revokeObjectURL(downloadUrl);

  updateStatus("Board exported as JSON.");
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "No due date";
  }

  const date = new Date(`${dateValue}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function createOption(value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  return option;
}

function cloneTasks(items) {
  return items.map((item) => ({ ...item }));
}

function updateStatus(message) {
  elements.statusText.textContent = message;
}

function getDateOffset(days) {
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate.toISOString().slice(0, 10);
}
