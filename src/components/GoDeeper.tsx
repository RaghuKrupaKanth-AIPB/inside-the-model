import { ExternalLink } from './ExternalLink';

export interface Resource {
  title: string;
  by: string;
  url: string;
  price: string;
  year?: number;
}

export function GoDeeper({ resources }: { resources: Resource[] }) {
  return (
    <ul className="deeper">
      {resources.map((r) => (
        <li key={r.url}>
          <ExternalLink href={r.url}>{r.title}</ExternalLink>
          <span className="deeper__meta">
            {r.by}
            {r.year ? ` · ${r.year}` : ''} · {r.price}
          </span>
        </li>
      ))}
    </ul>
  );
}
