/**
 * Discord links panel view switching
 */

import { SELECTORS } from './constants';

/**
 * Initialize Discord links panel with view switching
 */
export function initDiscordLinksPanelView() {
  const linksPanel = document.querySelector<HTMLElement>(SELECTORS.linksPanel);
  const mainView = document.querySelector<HTMLElement>(SELECTORS.linksMainView);
  const discordView = document.querySelector<HTMLElement>(SELECTORS.discordView);
  const discordTrigger = document.querySelector<HTMLButtonElement>(SELECTORS.discordTrigger);
  const backButton = document.querySelector<HTMLButtonElement>(SELECTORS.discordBack);
  const discordHeading = discordView?.querySelector<HTMLElement>('h3');

  if (!linksPanel || !mainView || !discordView || !discordTrigger || !backButton || !discordHeading) return;
  if (linksPanel.dataset.initialized === 'true') return;
  linksPanel.dataset.initialized = 'true';

  const showDiscordView = () => {
    linksPanel.setAttribute('aria-labelledby', 'discord-before-title');
    mainView.inert = true;
    mainView.setAttribute('aria-hidden', 'true');
    discordView.hidden = false;
    discordView.inert = false;
    discordView.removeAttribute('aria-hidden');
    void discordView.offsetWidth;
    linksPanel.classList.add('is-discord-view');
    discordHeading.focus({ preventScroll: true });
  };

  const showMainView = () => {
    linksPanel.setAttribute('aria-labelledby', 'links-heading');
    mainView.inert = false;
    mainView.removeAttribute('aria-hidden');
    discordView.inert = true;
    discordView.setAttribute('aria-hidden', 'true');
    linksPanel.classList.remove('is-discord-view');
    // Keep the hidden state in sync once the exit animation completes
    window.setTimeout(() => {
      if (!linksPanel.classList.contains('is-discord-view')) {
        discordView.hidden = true;
        discordTrigger.focus({ preventScroll: true });
      }
    }, 260);
  };

  discordTrigger.addEventListener('click', () => {
    showDiscordView();
  });

  backButton.addEventListener('click', showMainView);

  discordView.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      showMainView();
    }
  });
}
