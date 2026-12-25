export const SCROLL_CONTAINER_ID = 'app-scroll-container';

export function getScrollContainer(): HTMLElement | null {
  return document.getElementById(SCROLL_CONTAINER_ID);
}

export function getScrollTop(): number {
  const el = getScrollContainer();
  return el ? el.scrollTop : window.scrollY;
}

export function scrollToPosition(
  targetTop: number,
  behavior: ScrollBehavior = 'smooth'
): void {
  const el = getScrollContainer();
  if (!el) {
    window.scrollTo({ top: targetTop, behavior });
    return;
  }
  el.scrollTo({ top: targetTop, behavior });
}
