type Props = { html: string };

/**
 * Renders the article body. Server output is trusted because contributor
 * submissions go through Moderator/Admin review per PRD §F4. If we add a public
 * editor or accept HTML from less-trusted sources, swap in a sanitizer (DOMPurify)
 * before injecting.
 */
export function ArticleBody({ html }: Props) {
  return (
    <div
      className="prose prose-slate max-w-none prose-headings:font-semibold prose-img:rounded-lg"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
