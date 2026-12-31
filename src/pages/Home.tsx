import { useState } from 'react';
import { TextArea } from '@carbon/react';
import { LiveLab } from '../components/LiveLab';
import { TeardownBoard } from '../components/TeardownBoard';

export function Home() {
  const [sentence, setSentence] = useState('');

  return (
    <main className="home">
      <header className="home__hero">
        <p className="home__name">Inside the Model</p>
        <h1>What's inside the model?</h1>
        <TextArea
          id="sentence"
          labelText="Type your own sentence"
          placeholder="The dog didn't cross the road because it was tired"
          helperText="Your text stays on this computer."
          rows={2}
          value={sentence}
          onChange={(event) => setSentence(event.target.value)}
        />
      </header>
      <LiveLab text={sentence} />
      <TeardownBoard />
    </main>
  );
}
