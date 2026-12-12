import { SELECTORS } from './constants';
import { $ } from './utils';

const QUOTE_API = 'https://dummyjson.com/quotes/random';

type QuoteResponse = {
  quote?: string;
  author?: string;
};

function initCopyrightYear() {
  const year = $(SELECTORS.year);
  if (year) year.textContent = String(new Date().getFullYear());
}

function initScrollToTop() {
  const button = $(SELECTORS.scrollTop);
  if (!button) return;

  let frame: number | null = null;
  const updateVisibility = () => {
    if (frame !== null) return;

    frame = window.requestAnimationFrame(() => {
      frame = null;
      const visible = window.scrollY > 160 || button.matches(':focus-visible');
      button.classList.toggle('is-visible', visible);
      button.setAttribute('aria-hidden', String(!visible));
      button.tabIndex = visible ? 0 : -1;
    });
  };

  updateVisibility();
  window.addEventListener('scroll', updateVisibility, { passive: true });
  button.addEventListener('blur', updateVisibility);
  button.addEventListener('click', () => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
    updateVisibility();
  });
}

function initQuote() {
  const quote = document.querySelector<HTMLElement>('#footer-quote');
  const quoteText = document.querySelector<HTMLElement>('#footer-quote-text');
  const quoteAuthor = document.querySelector<HTMLElement>('#footer-quote-author');
  const refreshButton = document.querySelector<HTMLButtonElement>('#footer-quote-refresh');

  if (!quote || !quoteText || !quoteAuthor || !refreshButton) return;

  let isLoading = false;
  const loadQuote = async () => {
    if (isLoading) return;

    isLoading = true;
    refreshButton.disabled = true;
    refreshButton.setAttribute('aria-busy', 'true');

    try {
      const response = await fetch(QUOTE_API, { cache: 'no-store' });
      if (!response.ok) return;

      const data = await response.json() as QuoteResponse;
      if (typeof data.quote !== 'string' || typeof data.author !== 'string') return;

      quoteText.textContent = data.quote;
      quoteAuthor.textContent = data.author;
      quote.hidden = false;
    } catch {
      // Quotes are optional; keep the area hidden when the service is unavailable.
    } finally {
      isLoading = false;
      refreshButton.disabled = false;
      refreshButton.setAttribute('aria-busy', 'false');
    }
  };

  refreshButton.addEventListener('click', () => void loadQuote());
  void loadQuote();
}

function initFooterSpotlight() {
  const footer = document.querySelector<HTMLElement>('#site-footer');
  const svg = document.querySelector<SVGSVGElement>('#footer-brand-svg');
  const spotlight = document.querySelector<HTMLElement>('#footer-spotlight');

  if (!footer || !svg || !spotlight) return;

  const yorkLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-york');
  const developmentLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-development');
  const compactLayout = window.matchMedia('(max-width: 640px)');
  const updateBrandLayout = () => {
    const compact = compactLayout.matches;
    const height = compact ? 630 : 640;
    const developmentY = compact ? 578 : 585;
    const fontSize = compact ? 260 : 300;

    yorkLines.forEach((line) => line.setAttribute('y', compact ? '220' : '244'));
    developmentLines.forEach((line) => {
      line.setAttribute('y', String(developmentY));
      line.removeAttribute('textLength');
      line.removeAttribute('lengthAdjust');
    });

    const textBounds = developmentLines[0]?.getBBox();
    const textWidth = textBounds?.width || developmentLines[0]?.getComputedTextLength() || 1800;
    const viewBoxX = (textBounds?.x ?? 0) - 1.5;
    svg.setAttribute('viewBox', `${viewBoxX} 0 ${Math.ceil(textWidth + 3)} ${height}`);

    if (!textBounds) return;

    const bottomAdjustment = height - 1.25 - textBounds.y - textBounds.height;
    const finalDevelopmentY = developmentY + bottomAdjustment;
    developmentLines.forEach((line) => line.setAttribute('y', String(finalDevelopmentY)));
    yorkLines.forEach((line) => line.setAttribute('y', String(finalDevelopmentY - fontSize * 0.9)));
  };

  updateBrandLayout();
  compactLayout.addEventListener('change', updateBrandLayout);
  document.fonts.addEventListener('loadingdone', updateBrandLayout);

  let frame: number | null = null;
  const clearSpotlight = () => {
    footer.classList.remove('is-spotlight-active');
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
  };

  const updateTheme = () => {
    updateBrandLayout();
    void document.fonts.ready.then(updateBrandLayout);
    const theme = document.documentElement.dataset.theme;
    if (theme === 'light' || theme === 'newspaper') clearSpotlight();
  };
  const themeObserver = new MutationObserver(updateTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let pointerX = 0;
  let pointerY = 0;

  const scheduleSpotlightPosition = () => {
    if (frame !== null) return;

    frame = window.requestAnimationFrame(() => {
      frame = null;
      const bounds = footer.getBoundingClientRect();
      spotlight.style.transform = `translate3d(${pointerX - bounds.left}px, ${pointerY - bounds.top}px, 0) translate(-50%, -50%)`;
      footer.classList.add('is-spotlight-active');
    });
  };

  footer.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const theme = document.documentElement.dataset.theme;
    if (theme === 'light' || theme === 'newspaper') return;

    pointerX = event.clientX;
    pointerY = event.clientY;
    scheduleSpotlightPosition();
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (!footer.classList.contains('is-spotlight-active')) return;
    scheduleSpotlightPosition();
  }, { passive: true });

  footer.addEventListener('pointerleave', clearSpotlight);
}

export function initSiteFooter() {
  initCopyrightYear();
  initScrollToTop();
  initQuote();
  initFooterSpotlight();
}
