import MarkdownIt from 'markdown-it';

// html: false escapes any HTML in a note, so a card can never run markup from note text.
const md = new MarkdownIt({ html: false, linkify: true, breaks: true });

const defaultLinkOpen =
  md.renderer.rules.link_open ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet('target', '_blank');
  tokens[idx].attrSet('rel', 'noopener noreferrer');
  return defaultLinkOpen(tokens, idx, options, env, self);
};

// Task list items ("- [ ] text") shown as static check boxes on cards.
md.core.ruler.after('inline', 'task-lists', (state) => {
  for (const token of state.tokens) {
    if (token.type !== 'inline' || !token.children?.length) continue;
    const first = token.children[0];
    const m = first.type === 'text' ? /^\[([ xX])\]\s+/.exec(first.content) : null;
    if (!m) continue;
    first.content = first.content.slice(m[0].length);
    const box = new state.Token('html_inline', '', 0);
    box.content = `<span class="md-check${m[1] === ' ' ? '' : ' is-checked'}" aria-hidden="true"></span>`;
    token.children.unshift(box);
  }
});

// The task-list rule above inserts html_inline tokens; allow only those, escape all others.
const escapeHtml = md.utils.escapeHtml;
md.renderer.rules.html_inline = (tokens, idx) => {
  const content = tokens[idx].content;
  return content.startsWith('<span class="md-check') ? content : escapeHtml(content);
};

export function renderMarkdown(source: string): string {
  return md.render(source);
}
