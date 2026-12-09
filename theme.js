// Restore an explicit preference before styles load, avoiding a theme flash.
try {
  const savedTheme = localStorage.getItem("magic-theme");
  if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";
} catch (_) {
  // The light theme remains usable when browser storage is unavailable.
}
