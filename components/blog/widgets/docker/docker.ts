// Shared bits for the Docker chapter of the Tiffin story.

/** Docker brand blue, and darker / lighter shades for small text. */
export const DOCKER = '#2496ED';
/** Brand-blue text on light surfaces (passes contrast on white). */
export const DOCKER_TEXT = 'text-[#0B5FA5] dark:text-[#7CC4FA]';

/** "Cached" means reused. Same green the series uses for good news. */
export const CACHED_CHIP =
  'bg-[#6FA55A]/15 text-[#3F6B2E] ring-[#6FA55A]/40 dark:text-[#BCD6A0]';
/** "Rebuilt" means work was done. Docker blue. */
export const BUILT_CHIP =
  'bg-[#2496ED]/15 text-[#0B5FA5] ring-[#2496ED]/40 dark:text-[#9CD2FA]';
/** Something went wrong: OOM, a changed input. */
export const WARN_CHIP =
  'bg-[#E8553D]/15 text-[#B93D25] ring-[#E8553D]/40 dark:text-[#F4A898]';
export const AMBER_CHIP =
  'bg-[#D49A1F]/15 text-[#7A560E] ring-[#D49A1F]/40 dark:text-[#EBC877]';

/** One shared "playing by itself" hint so all three widgets read the same. */
export const AUTOPLAY_HINT =
  'Playing by itself. Press any button to take over.';
