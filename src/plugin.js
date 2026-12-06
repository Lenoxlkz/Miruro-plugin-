// Entry point for Miruro Anime Kino plugin.
// Re-exports only the public contract functions wrapped in centralized middleware.

export {
  search,
  home,
  browse,
  episodes,
  meta,
  section,
  categories,
} from "./exports/catalog.js";

export { resolve } from "./exports/resolve.js";

export {
  settingsStatus,
  action,
  validateSettings,
} from "./exports/settings.js";

export {
  screen,
  screenEvent,
} from "./exports/screen.js";
