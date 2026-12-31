import { Button, RadioButton, RadioButtonGroup } from '@carbon/react';
import { useState, type ReactNode } from 'react';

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
        <Button size="md" disabled={picked === null} onClick={() => onAnswer(picked!)}>
          {button}
        </Button>
      )}
      <div className="quiz__result" role="status">{answered && children}</div>
    </div>
  );
}
