(function () {
  const shell = document.querySelector("[data-api-base-url]");
  if (!shell) {
    return;
  }

  const apiBaseUrl = shell.getAttribute("data-api-base-url");
  const loginForm = document.getElementById("login-form");
  const messageBox = document.getElementById("message-box");
  const tokenBox = document.getElementById("token-box");
  const sessionSummary = document.getElementById("session-summary");
  const loadDashboardButton = document.getElementById("load-dashboard");

  function setMessage(message, isError) {
    messageBox.textContent = message;
    messageBox.style.color = isError ? "#9c2f19" : "";
  }

  function getToken() {
    return sessionStorage.getItem("taskflow_token") || "";
  }

  async function loadDashboard() {
    const token = getToken();
    if (!token) {
      setMessage("Log in first so the dashboard request can use your JWT token.", true);
      return;
    }

    const response = await fetch(`${apiBaseUrl}/api/dashboard`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("Dashboard request failed.");
    }

    const data = await response.json();
    document.getElementById("total-projects").textContent = data.totalProjects;
    document.getElementById("total-tasks").textContent = data.totalTasks;
    document.getElementById("pending-tasks").textContent = data.pendingTasks;
    document.getElementById("completed-tasks").textContent = data.completedTasks;
    document.getElementById("overdue-tasks").textContent = data.overdueTasks;
    setMessage("Dashboard loaded successfully from the API.", false);
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error("Login failed. Check the seeded account details.");
      }

      const data = await response.json();
      sessionStorage.setItem("taskflow_token", data.token);
      tokenBox.value = data.token;
      sessionSummary.innerHTML = `<strong>${data.fullName}</strong><br>${data.email}<br>Role: ${data.role}`;
      setMessage("Login successful. JWT stored in this browser tab.", false);
    } catch (error) {
      setMessage(error.message || "Unable to complete login.", true);
    }
  });

  loadDashboardButton.addEventListener("click", async function () {
    try {
      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Unable to load dashboard.", true);
    }
  });
})();
