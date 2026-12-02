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
  const brand = document.querySelector<HTMLElement>('#footer-brand');
  const svg = document.querySelector<SVGSVGElement>('#footer-brand-svg');
  const gradient = svg?.querySelector<SVGRadialGradientElement>('#footer-cursor-glow');

  if (!brand || !svg || !gradient) return;

  const yearLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-york');
  const developmentLines = svg.querySelectorAll<SVGTextElement>('.footer-brand-development');
  const configureLayout = () => {
    const compact = window.matchMedia('(max-width: 640px)').matches;
    const width = compact ? 1000 : 1600;
    const height = compact ? 540 : 575;

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    yearLines.forEach((line) => line.setAttribute('y', compact ? '220' : '244'));
    developmentLines.forEach((line) => {
      line.setAttribute('y', compact ? '495' : '520');
      line.setAttribute('textLength', String(width - 40));
      line.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    });
    gradient.setAttribute('r', compact ? '245' : '225');
  };

  configureLayout();
  window.addEventListener('resize', configureLayout, { passive: true });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  brand.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    const bounds = svg.getBoundingClientRect();
    const { width, height } = svg.viewBox.baseVal;
    const x = ((event.clientX - bounds.left) / bounds.width) * width;
    const y = ((event.clientY - bounds.top) / bounds.height) * height;

    gradient.setAttribute('cx', x.toFixed(1));
    gradient.setAttribute('cy', y.toFixed(1));
    brand.classList.add('is-active');
  }, { passive: true });

  brand.addEventListener('pointerleave', () => brand.classList.remove('is-active'));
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
