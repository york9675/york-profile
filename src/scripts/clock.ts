/**
 * Live clock and time display functionality
 */

import { $ } from './utils';
import { SELECTORS } from './constants';

let clockTimerId: number | null = null;
let isClockInitialized = false;
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Taipei',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

/**
 * Update clock display with current time
 */
function updateClocks() {
  const now = new Date();
  const local = timeFormatter.format(now);
  const date = dateFormatter.format(now);
  const localEl = $(SELECTORS.localTime);
  const dateEl = $(SELECTORS.localDate);
  if (localEl) localEl.textContent = local;
  if (dateEl) {
    dateEl.textContent = date;
    dateEl.setAttribute('datetime', date);
  }
}

/**
 * Schedule next clock tick at the next minute boundary
 */
function scheduleClockTick() {
  window.clearTimeout(clockTimerId);
  updateClocks();
  const delayToNextMinute = 60000 - (Date.now() % 60000);
  clockTimerId = window.setTimeout(scheduleClockTick, delayToNextMinute);
}

/**
 * Initialize clock functionality
 */
export function initClock() {
  if (isClockInitialized) {
    updateClocks();
    return;
  }

  isClockInitialized = true;
  scheduleClockTick();

  // Pause clock when page is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearTimeout(clockTimerId);
      return;
    }
    scheduleClockTick();
  });

  // Cleanup on page hide
  window.addEventListener('pagehide', () => {
    window.clearTimeout(clockTimerId);
  });

}
