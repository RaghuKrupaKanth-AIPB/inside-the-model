import { model } from '../content/stages';

export type LabelKind = 'LIVE' | 'RECORDED' | 'ILLUSTRATION';

/**
 * The honesty label on every panel. The border style carries the meaning
 * as well as the word: solid = live, outline = recorded, dashed = illustration.
 */
export function SourceLabel({ kind, detail }: { kind: LabelKind; detail?: string }) {
  return (
    <p className="source-label">
      <span className={`source-label__kind source-label__kind--${kind.toLowerCase()}`}>{kind}</span>
      <span className="source-label__model">
        {model.name} · version {model.revision.slice(0, 7)}
        {detail && ` · ${detail}`}
      </span>
    </p>
  );
}
