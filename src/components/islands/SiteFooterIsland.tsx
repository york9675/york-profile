import { useEffect } from 'preact/hooks';
import { SELECTORS } from '../../scripts/constants';
import { $ } from '../../scripts/utils';

const QUOTE_API = 'https://dummyjson.com/quotes/random';

type QuoteResponse = {
  quote?: unknown;
  author?: unknown;
};

function updateCopyrightYear() {
  const year = $(SELECTORS.year);
  if (year) year.textContent = String(new Date().getFullYear());
}

function initScrollToTop() {
  const button = $(SELECTORS.scrollTop);
  if (!button) return;

  const updateVisibility = () => {
    const visible = window.scrollY > 160;
    button.classList.toggle('is-visible', visible);
    button.setAttribute('aria-hidden', String(!visible));
    button.tabIndex = visible ? 0 : -1;
  };

  updateVisibility();
  window.addEventListener('scroll', updateVisibility, { passive: true });
  button.addEventListener('click', () => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  });
}

function initFooterQuote() {
  const footer = document.querySelector('#site-footer');
  const quote = document.querySelector<HTMLElement>('#footer-quote');
  const quoteText = document.querySelector<HTMLElement>('#footer-quote-text');
  const quoteAuthor = document.querySelector<HTMLElement>('#footer-quote-author');
  const refreshButton = document.querySelector<HTMLButtonElement>('#footer-quote-refresh');

  if (!footer || !quote || !quoteText || !quoteAuthor || !refreshButton) return;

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
      // The quote is optional; leave it hidden when the API is unavailable.
    } finally {
      isLoading = false;
      refreshButton.disabled = false;
      refreshButton.setAttribute('aria-busy', 'false');
    }
  };

  refreshButton.addEventListener('click', () => void loadQuote());

  if (!('IntersectionObserver' in window)) {
    void loadQuote();
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    void loadQuote();
  }, { rootMargin: '160px' });
  observer.observe(footer);
}

function initFooterGlow() {
  const footer = document.querySelector<HTMLElement>('#site-footer');
  const svg = document.querySelector<SVGSVGElement>('#footer-brand-svg');
  const spotlight = document.querySelector<HTMLElement>('#footer-spotlight');

  if (!footer || !svg || !spotlight) return;

  const yearLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-york');
  const developmentLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-development');
  const compactLayout = window.matchMedia('(max-width: 640px)');
  const configureLayout = () => {
    const compact = compactLayout.matches;
    const height = compact ? 630 : 640;
    const developmentY = compact ? 578 : 585;
    const fontSize = compact ? 260 : 300;

    yearLines.forEach((line) => line.setAttribute('y', compact ? '220' : '244'));
    developmentLines.forEach((line) => {
      line.setAttribute('y', String(developmentY));
      line.removeAttribute('textLength');
      line.removeAttribute('lengthAdjust');
    });

    const textBounds = developmentLines[0]?.getBBox();
    const textWidth = textBounds?.width || developmentLines[0]?.getComputedTextLength() || (compact ? 1000 : 1800);
    const viewBoxX = (textBounds?.x ?? 0) - 1.5;
    const width = Math.ceil(textWidth + 3);
    svg.setAttribute('viewBox', `${viewBoxX} 0 ${width} ${height}`);

    if (textBounds) {
      const bottomAdjustment = height - 1.25 - textBounds.y - textBounds.height;
      const finalDevelopmentY = developmentY + bottomAdjustment;
      developmentLines.forEach((line) => {
        line.setAttribute('y', String(finalDevelopmentY));
      });
      yearLines.forEach((line) => {
        line.setAttribute('y', String(finalDevelopmentY - fontSize * 0.9));
      });
    }
  };

  configureLayout();
  compactLayout.addEventListener('change', configureLayout);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let pointerX = 0;
  let pointerY = 0;
  let spotlightFrame: number | null = null;
  const clearSpotlight = () => {
    footer.classList.remove('is-spotlight-active');
    if (spotlightFrame !== null) window.cancelAnimationFrame(spotlightFrame);
    spotlightFrame = null;
  };
  const themeObserver = new MutationObserver(() => {
    const theme = document.documentElement.dataset.theme;
    if (theme === 'light' || theme === 'newspaper') clearSpotlight();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  footer.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const theme = document.documentElement.dataset.theme;
    if (theme === 'light' || theme === 'newspaper') return;

    pointerX = event.clientX;
    pointerY = event.clientY;
    if (spotlightFrame !== null) return;

    spotlightFrame = window.requestAnimationFrame(() => {
      spotlightFrame = null;
      const bounds = footer.getBoundingClientRect();
      const x = pointerX - bounds.left;
      const y = pointerY - bounds.top;
      spotlight.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (!footer.classList.contains('is-spotlight-active')) footer.classList.add('is-spotlight-active');
    });
  }, { passive: true });

  footer.addEventListener('pointerleave', clearSpotlight);
}

export default function SiteFooterIsland() {
  useEffect(() => {
    updateCopyrightYear();
    initScrollToTop();
    initFooterQuote();
    initFooterGlow();
  }, []);

  return null;
}
