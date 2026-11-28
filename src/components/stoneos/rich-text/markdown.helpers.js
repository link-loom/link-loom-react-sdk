// Markdown ⇄ HTML for the SDK's `TextEditor` (Tiptap), which reads HTML and, with `outputFormat="markdown"`,
// writes markdown back. Fenced code blocks are escaped and wrapped in <pre><code>, so raw HTML inside a fence is
// shown as source instead of being rendered as live elements.
const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const inlineFormat = (value) =>
  value
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

export const markdownToHtml = (markdown) => {
  if (!markdown) {
    return '';
  }

  const lines = String(markdown).split('\n');
  const result = [];
  let inList = false;
  let inCodeBlock = false;
  let codeBuffer = [];
  let codeLang = '';

  const closeList = () => {
    if (!inList) {
      return;
    }
    result.push('</ul>');
    inList = false;
  };

  const flushCode = () => {
    const langClass = codeLang ? ` class="language-${codeLang}"` : '';
    result.push(`<pre><code${langClass}>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
    inCodeBlock = false;
    codeLang = '';
    codeBuffer = [];
  };

  for (const line of lines) {
    const fence = line.match(/^```(\w*)\s*$/);

    if (fence) {
      if (inCodeBlock) {
        flushCode();
      } else {
        closeList();
        inCodeBlock = true;
        codeLang = fence[1];
        codeBuffer = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    const heading = line.match(/^(#{1,3}) (.+)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      result.push(`<h${level}>${inlineFormat(heading[2])}</h${level}>`);
      continue;
    }

    const bullet = line.match(/^[-*] (.+)$/);
    if (bullet) {
      if (!inList) {
        result.push('<ul>');
        inList = true;
      }
      result.push(`<li>${inlineFormat(bullet[1])}</li>`);
      continue;
    }

    closeList();
    result.push(line.trim() === '' ? '' : `<p>${inlineFormat(line)}</p>`);
  }

  if (inCodeBlock) {
    flushCode();
  }
  closeList();

  return result.join('');
};

// Plain text of a markdown string, for previews and titles.
export const markdownToText = (markdown) =>
  String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_~`#>-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
