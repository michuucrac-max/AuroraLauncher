(() => {
  "use strict";

  const clock = document.getElementById("clock");
  const date = document.getElementById("date");
  const search = document.getElementById("app-search");
  const grid = document.getElementById("app-grid");
  const count = document.getElementById("app-count");
  const status = document.getElementById("status");
  const refreshButton = document.getElementById("refresh-button");

  let apps = [];

  function updateClock() {
    const now = new Date();
    clock.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit", minute: "2-digit", hour12: false
    }).format(now);
    date.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long", day: "numeric", month: "long"
    }).format(now);
  }

  function initials(label) {
    return label.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
  }

  function renderApps() {
    const query = search.value.trim().toLocaleLowerCase();
    const filtered = apps.filter(app => app.label.toLocaleLowerCase().includes(query));
    count.textContent = String(filtered.length);
    grid.replaceChildren();

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = apps.length ? "No applications found." : "No launcher applications were found.";
      grid.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach(app => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "app-item";
      button.setAttribute("aria-label", "Open " + app.label);

      const icon = document.createElement("span");
      icon.className = "app-icon";
      icon.textContent = initials(app.label);

      const label = document.createElement("span");
      label.className = "app-name";
      label.textContent = app.label;

      button.append(icon, label);
      button.addEventListener("click", () => {
        if (window.AuroraAndroid && window.AuroraAndroid.launchApp(app.packageName)) {
          status.textContent = "Opening " + app.label;
        } else {
          status.textContent = "Unable to open app";
        }
      });
      fragment.append(button);
    });
    grid.append(fragment);
  }

  function loadApps() {
    try {
      if (!window.AuroraAndroid) {
        apps = [];
        status.textContent = "Preview mode";
      } else {
        apps = JSON.parse(window.AuroraAndroid.getApps()).map(item => ({
          label: String(item.label || "Application"),
          packageName: String(item.packageName || "")
        })).filter(item => item.packageName);
        status.textContent = "Applications loaded";
      }
    } catch (error) {
      apps = [];
      status.textContent = "Could not load applications";
    }
    renderApps();
  }

  search.addEventListener("input", renderApps);
  refreshButton.addEventListener("click", loadApps);
  updateClock();
  window.setInterval(updateClock, 15000);
  loadApps();
})();
