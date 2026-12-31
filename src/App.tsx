import { Theme } from '@carbon/react';
import { useEffect } from 'react';
import { useLive } from './app/useLive';
import { useRoute } from './app/useRoute';
import { SiteFooter } from './components/SiteFooter';
import { stages } from './content/stages';
import { AboutPage } from './pages/AboutPage';
import { DonePage } from './pages/DonePage';
import { FinalPage } from './pages/FinalPage';
import { Home } from './pages/Home';
import { MethodsPage } from './pages/MethodsPage';
import { StagePage } from './pages/StagePage';
import { useProgress } from './progress/useProgress';

export function App() {
  const route = useRoute();
  const live = useLive();
  const store = useProgress();
  const number = Number(route.match(/^\/stage\/(\d+)$/)?.[1]);
  const page = stages[number - 1]?.title
    ?? { '/final': 'Rebuild the chain', '/done': 'Your scores', '/methods': 'Methods and sources', '/about': 'About' }[route];

  // Each page needs its own title for tabs and screen readers.
  useEffect(() => {
    document.title = page ? `${page} · Inside the Model` : 'Inside the Model';
  }, [page]);

  return (
    <Theme theme="g100">
      {stages[number - 1] ? (
        <StagePage key={number} number={number} live={live} store={store} />
      ) : route === '/final' ? (
        <FinalPage store={store} />
      ) : route === '/done' ? (
        <DonePage store={store} />
      ) : route === '/methods' ? (
        <MethodsPage />
      ) : route === '/about' ? (
        <AboutPage />
      ) : (
        <Home live={live} store={store} />
      )}
      <SiteFooter />
    </Theme>
  );
}
