import { Button, RadioButton, RadioButtonGroup } from '@carbon/react';
import { useRef, useState, type ReactNode } from 'react';

interface Props {
  name: string;
  question: string;
  options: string[];
  button: string;
  /** Set once answered; the choices then lock. */
  chosen?: number;
  onAnswer: (choice: number) => void;
  /** Shown after answering. */
  children?: ReactNode;
}

export function Quiz({ name, question, options, button, chosen, onAnswer, children }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = chosen !== undefined;
  const result = useRef<HTMLDivElement>(null);

  // The button disappears once used, so move focus to the answer instead of losing it.
  const submit = () => {
    onAnswer(picked!);
    requestAnimationFrame(() => result.current?.focus());
  };

  return (
    <div className="quiz">
      <RadioButtonGroup
        legendText={question}
        name={name}
        orientation="vertical"
        readOnly={answered}
        valueSelected={String(chosen ?? picked ?? '')}
        onChange={(value) => setPicked(Number(value))}
      >
        {options.map((option, i) => (
          <RadioButton key={i} id={`${name}-${i}`} value={String(i)} labelText={option} />
        ))}
      </RadioButtonGroup>
      {!answered && (
        <Button size="md" disabled={picked === null} onClick={submit}>
          {button}
        </Button>
      )}
      <div className="quiz__result" role="status" tabIndex={-1} ref={result}>{answered && children}</div>
    </div>
  );
}
