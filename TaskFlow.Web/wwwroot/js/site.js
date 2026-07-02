(function () {
  const shell = document.querySelector("[data-api-base-url]");
  if (!shell) {
    return;
  }

  const apiBaseUrl = shell.getAttribute("data-api-base-url");
  const page = shell.getAttribute("data-page");
  const loginForm = document.getElementById("login-form");
  const messageBox = document.getElementById("message-box");
  const tokenBox = document.getElementById("token-box");
  const sessionSummary = document.getElementById("session-summary");

  function setMessage(message, isError) {
    if (!messageBox) {
      return;
    }

    messageBox.textContent = message;
    messageBox.style.color = isError ? "#9c2f19" : "";
  }

  function getToken() {
    return sessionStorage.getItem("taskflow_token") || "";
  }

  function getSession() {
    const raw = sessionStorage.getItem("taskflow_session");
    return raw ? JSON.parse(raw) : null;
  }

  function setSession(data) {
    sessionStorage.setItem("taskflow_token", data.token);
    sessionStorage.setItem("taskflow_session", JSON.stringify(data));
  }

  function updateSessionPanels() {
    const session = getSession();
    if (!session) {
      return;
    }

    if (tokenBox) {
      tokenBox.value = session.token;
    }

    if (sessionSummary) {
      sessionSummary.innerHTML = `<strong>${session.fullName}</strong><br>${session.email}<br>Role: ${session.role}`;
    }

    const projectSessionSummary = document.getElementById("projects-session-summary");
    if (projectSessionSummary) {
      projectSessionSummary.innerHTML = `<strong>${session.fullName}</strong><br>${session.email}<br>Role: ${session.role}`;
    }
  }

  async function apiGet(path) {
    const token = getToken();
    const response = await fetch(`${apiBaseUrl}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (!response.ok) {
      throw new Error(`Request failed for ${path}.`);
    }

    return response.json();
  }

  async function apiSend(path, method, body) {
    const token = getToken();
    if (!token) {
      throw new Error("Login first so the request can use your JWT token.");
    }

    const response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Request failed for ${path}.`);
    }

    return response.json();
  }

  async function loadDashboard() {
    const data = await apiGet("/api/dashboard");
    document.getElementById("total-projects").textContent = data.totalProjects;
    document.getElementById("total-tasks").textContent = data.totalTasks;
    document.getElementById("pending-tasks").textContent = data.pendingTasks;
    document.getElementById("completed-tasks").textContent = data.completedTasks;
    document.getElementById("overdue-tasks").textContent = data.overdueTasks;
    setMessage("Dashboard loaded successfully from the API.", false);
  }

  function renderProjects(projects) {
    const target = document.getElementById("projects-list");
    if (!target) {
      return;
    }

    if (!projects.length) {
      target.innerHTML = "No projects returned from the API yet.";
      return;
    }

    target.innerHTML = projects.map(project => `
      <article class="resource-card">
        <h3>${project.name}</h3>
        <div>${project.description || "No description provided."}</div>
        <div class="resource-meta">
          <span class="tag">Owner: ${project.ownerName}</span>
          <span class="tag">${project.isArchived ? "Archived" : "Active"}</span>
        </div>
      </article>
    `).join("");
  }

  function renderTasks(tasks) {
    const target = document.getElementById("tasks-list");
    if (!target) {
      return;
    }

    if (!tasks.length) {
      target.innerHTML = "No tasks returned from the API yet.";
      return;
    }

    target.innerHTML = tasks.map(task => `
      <article class="resource-card">
        <h3>${task.title}</h3>
        <div>${task.description || "No description provided."}</div>
        <div class="resource-meta">
          <span class="tag">${task.projectName}</span>
          <span class="tag">Status: ${task.status}</span>
          <span class="tag">Priority: ${task.priority}</span>
          <span class="tag">${task.assignedToUserName || "Unassigned"}</span>
        </div>
      </article>
    `).join("");
  }

  async function loadProjects() {
    const projects = await apiGet("/api/projects");
    renderProjects(projects);
    populateProjectSelectors(projects);
    setMessage("Projects loaded successfully.", false);
  }

  async function loadTasks(path) {
    const tasks = await apiGet(path || "/api/tasks");
    renderTasks(tasks);
    setMessage("Tasks loaded successfully.", false);
  }

  function populateProjectSelectors(projects) {
    const selectors = [
      document.getElementById("task-project-id"),
      document.getElementById("task-project-filter")
    ].filter(Boolean);

    selectors.forEach(select => {
      const firstOption = select.id === "task-project-filter"
        ? `<option value="">All projects</option>`
        : `<option value="">Select a project</option>`;

      select.innerHTML = firstOption + projects.map(project =>
        `<option value="${project.id}">${project.name}</option>`
      ).join("");
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      try {
        const data = await apiSend("/api/auth/login", "POST", { email, password });
        setSession(data);
        updateSessionPanels();
        setMessage("Login successful. JWT stored in this browser tab.", false);
      } catch (error) {
        setMessage(error.message || "Unable to complete login.", true);
      }
    });
  }

  const dashboardButton = document.getElementById("load-dashboard");
  if (dashboardButton) {
    dashboardButton.addEventListener("click", async function () {
      try {
        await loadDashboard();
      } catch (error) {
        setMessage(error.message || "Unable to load dashboard.", true);
      }
    });
  }

  const projectsButton = document.getElementById("load-projects");
  if (projectsButton) {
    projectsButton.addEventListener("click", async function () {
      try {
        await loadProjects();
      } catch (error) {
        setMessage(error.message || "Unable to load projects.", true);
      }
    });
  }

  const projectForm = document.getElementById("project-form");
  if (projectForm) {
    projectForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      try {
        await apiSend("/api/projects", "POST", {
          name: document.getElementById("project-name").value,
          description: document.getElementById("project-description").value
        });

        await loadProjects();
        projectForm.reset();
        setMessage("Project created successfully.", false);
      } catch (error) {
        setMessage(error.message || "Unable to create project.", true);
      }
    });
  }

  const tasksButton = document.getElementById("load-tasks");
  if (tasksButton) {
    tasksButton.addEventListener("click", async function () {
      try {
        const filter = document.getElementById("task-project-filter");
        const path = filter && filter.value
          ? `/api/tasks/project/${filter.value}`
          : "/api/tasks";
        await loadTasks(path);
      } catch (error) {
        setMessage(error.message || "Unable to load tasks.", true);
      }
    });
  }

  const myTasksButton = document.getElementById("load-my-tasks");
  if (myTasksButton) {
    myTasksButton.addEventListener("click", async function () {
      try {
        await loadTasks("/api/tasks/my");
      } catch (error) {
        setMessage(error.message || "Unable to load assigned tasks.", true);
      }
    });
  }

  const taskForm = document.getElementById("task-form");
  if (taskForm) {
    taskForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      try {
        await apiSend("/api/tasks", "POST", {
          title: document.getElementById("task-title").value,
          description: document.getElementById("task-description").value,
          projectId: Number(document.getElementById("task-project-id").value),
          status: document.getElementById("task-status").value,
          priority: document.getElementById("task-priority").value,
          dueDate: document.getElementById("task-due-date").value || null
        });

        await loadTasks("/api/tasks");
        taskForm.reset();
        setMessage("Task created successfully.", false);
      } catch (error) {
        setMessage(error.message || "Unable to create task.", true);
      }
    });
  }

  updateSessionPanels();

  if (page === "dashboard" && getToken()) {
    loadDashboard().catch(() => setMessage("Login and reload metrics to view the dashboard.", true));
  }

  if (page === "projects") {
    loadProjects().catch(() => setMessage("Login and load projects to view project data.", true));
  }

  if (page === "tasks") {
    loadProjects().catch(() => setMessage("Login and load projects before creating tasks.", true));
    loadTasks("/api/tasks").catch(() => setMessage("Login and load tasks to view task data.", true));
  }
})();
