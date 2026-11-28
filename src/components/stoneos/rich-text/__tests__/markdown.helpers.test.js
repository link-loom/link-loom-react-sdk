import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { markdownToHtml, markdownToText } from '../markdown.helpers.js';

describe('markdownToHtml', () => {
  it('answers an empty string for empty input', () => {
    assert.equal(markdownToHtml(''), '');
    assert.equal(markdownToHtml(null), '');
  });

  it('renders headings, paragraphs and inline marks', () => {
    assert.equal(
      markdownToHtml('# Title\nA **bold** and *soft* ~~gone~~ `code`'),
      '<h1>Title</h1><p>A <strong>bold</strong> and <em>soft</em> <s>gone</s> <code>code</code></p>',
    );
  });

  it('groups bullets into one list and closes it before a paragraph', () => {
    assert.equal(markdownToHtml('- one\n* two\nafter'), '<ul><li>one</li><li>two</li></ul><p>after</p>');
  });

  it('escapes raw HTML inside a fenced code block', () => {
    assert.equal(
      markdownToHtml('```js\n<b>x</b>\n```'),
      '<pre><code class="language-js">&lt;b&gt;x&lt;/b&gt;</code></pre>',
    );
  });
});

describe('markdownToText', () => {
  it('drops marks and code blocks and collapses whitespace', () => {
    assert.equal(markdownToText('# Title\n\n**bold** text\n```\ncode\n```'), 'Title bold text');
  });
});
