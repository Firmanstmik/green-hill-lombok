import { wholeWords } from '@/lib/wholeWords';

/** A headline written as "first line|second line": the last line takes the leaf green. */
export function HomeHeading({ id, text, as: Tag = 'h2' }: { id: string; text: string; as?: 'h1' | 'h2' }) {
  const lines = text.split('|');
  return (
    <Tag id={id} className="gh-home__title">
      {lines.map((line, i) => (
        <span key={i} className={i > 0 && i === lines.length - 1 ? 'is-leaf' : undefined}>
          {wholeWords(line)}{' '}
        </span>
      ))}
    </Tag>
  );
}
