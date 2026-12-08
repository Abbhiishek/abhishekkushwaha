import { widgets } from './widgets';

// A line in a post that reads `{{widget:name}}` becomes a live component.
// showdown wraps it in a paragraph, so that's what we split on.
const WIDGET = /<p>\s*\{\{widget:([a-z0-9-]+)\}\}\s*<\/p>/g;

const prose =
  'blog-prose prose prose-lg prose-zinc dark:prose-invert mx-auto w-full max-w-[68ch] text-left';

/** Renders post HTML, with interactive widgets mounted where the post asks. */
export function PostBody({ html }: { html: string }) {
  const parts = html.split(WIDGET);
  // split() with a capture group alternates: html, name, html, name, ...
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) {
          return part.trim() ? (
            <div
              key={i}
              className={prose}
              dangerouslySetInnerHTML={{ __html: part }}
            />
          ) : null;
        }
        const Widget = widgets[part];
        return Widget ? (
          <div key={i} className="-mx-2 my-10 text-left sm:mx-auto sm:w-full sm:max-w-3xl">
            <Widget />
          </div>
        ) : null;
      })}
    </>
  );
}
