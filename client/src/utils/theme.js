export const getTheme = () => {
  try {
    return localStorage.getItem("pp_theme") || "light";
  } catch {
    return "light";
  }
};

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("pp_theme", theme);
  } catch {
    // storage unavailable, theme just won't persist
  }
};