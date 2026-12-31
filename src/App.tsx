import { Theme } from '@carbon/react';
import { useLive } from './app/useLive';
import { useRoute } from './app/useRoute';
import { stages } from './content/stages';
import { DonePage } from './pages/DonePage';
import { FinalPage } from './pages/FinalPage';
import { Home } from './pages/Home';
import { StagePage } from './pages/StagePage';
import { useProgress } from './progress/useProgress';

export function App() {
  const route = useRoute();
  const live = useLive();
  const store = useProgress();
  const number = Number(route.match(/^\/stage\/(\d+)$/)?.[1]);

  return (
    <Theme theme="g100">
      {stages[number - 1] ? (
        <StagePage key={number} number={number} live={live} store={store} />
      ) : route === '/final' ? (
        <FinalPage store={store} />
      ) : route === '/done' ? (
        <DonePage store={store} />
      ) : (
        <Home live={live} store={store} />
      )}
    </Theme>
  );
}
