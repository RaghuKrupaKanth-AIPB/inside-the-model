import { useEffect, useState } from 'react';

/** The part after # in the address, so the browser's Back button works. */
export function useRoute() {
  const [route, setRoute] = useState(() => location.hash.slice(1) || '/');

  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(1) || '/');
      window.scrollTo(0, 0);
      // Move keyboard and screen reader focus to the new page's heading.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('h1')?.focus());
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return route;
}
