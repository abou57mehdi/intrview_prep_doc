import { useEffect, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

export interface ScrollTarget {
  hash?: string;
  y?: number;
}

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (typeof node === 'object' && 'props' in node) {
    return textOf((node.props as { children?: ReactNode }).children);
  }
  return '';
}

const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g');

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function makeHeading(Tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6') {
  return function Heading({ children }: { children?: ReactNode }) {
    return <Tag id={slugifyHeading(textOf(children))}>{children}</Tag>;
  };
}

export default function Reader({
  markdown,
  scrollTarget,
}: {
  markdown: string;
  scrollTarget: ScrollTarget | null;
}) {
  useEffect(() => {
    if (!scrollTarget) return;
    if (scrollTarget.hash) {
      document.getElementById(scrollTarget.hash)?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, scrollTarget.y ?? 0);
    }
  }, [scrollTarget]);

  return (
    <div className="md">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: makeHeading('h1'),
          h2: makeHeading('h2'),
          h3: makeHeading('h3'),
          h4: makeHeading('h4'),
          h5: makeHeading('h5'),
          h6: makeHeading('h6'),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
