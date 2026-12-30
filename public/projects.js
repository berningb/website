const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "short",
  day: "numeric",
});
const isoFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/New_York",
});

async function refreshProjects() {
  try {
    const response = await fetch("/api/projects", { cache: "no-store" });
    if (!response.ok) return;
    const updates = await response.json();
    for (const project of ["cards", "backpack", "holdout", "wirebound", "front", "prison", "colony", "hearth", "pixel", "isles", "fish", "vortex", "bender"]) {
      const timestamp = updates[project];
      if (!Number.isFinite(timestamp)) continue;
      const date = document.querySelector("." + project + " time");
      date.dateTime = isoFormat.format(timestamp);
      date.textContent = dateFormat.format(timestamp);
    }
  } catch {
    // Keep the last published dates visible while offline.
  }
}

window.addEventListener("pageshow", refreshProjects);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshProjects();
});
