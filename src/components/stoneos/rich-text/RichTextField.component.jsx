import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import TextEditor from '../../text-editor/TextEditor.jsx';
import { markdownToHtml } from './markdown.helpers.js';
import { resolveRichTextFieldLabels } from './richTextField.labels.js';

const TOOLBAR_OPTIONS = ['heading', 'bold', 'italic', 'underline', 'strike', 'code', 'list', 'blockquote', 'codeBlock', 'link'];

// Room between the inline label and the first toolbar button.
const LABEL_GAP = 24;

// The typography of rendered markdown, matched to the kit's scale.
const READ_STYLES = {
  fontSize: 'var(--stos-fs-13, 13px)',
  color: 'text.primary',
  lineHeight: 1.6,
  '& p': { margin: '0 0 8px' },
  '& p:last-child': { marginBottom: 0 },
  '& h1': { fontSize: 'var(--stos-fs-16, 16px)', fontWeight: 600, margin: '12px 0 4px' },
  '& h2': { fontSize: 'var(--stos-fs-14, 14px)', fontWeight: 600, margin: '12px 0 4px' },
  '& h3': { fontSize: 'var(--stos-fs-13, 13px)', fontWeight: 600, margin: '10px 0 4px' },
  '& ul, & ol': { margin: '0 0 8px', paddingLeft: 20 },
  '& li': { margin: '2px 0' },
  '& code': {
    fontFamily: 'var(--stos-font-mono, monospace)',
    fontSize: 'var(--stos-fs-12, 12px)',
    backgroundColor: 'var(--stos-bg-muted)',
    borderRadius: 'var(--stos-radius-xs, 4px)',
    padding: '1px 4px',
  },
  '& pre': {
    fontFamily: 'var(--stos-font-mono, monospace)',
    fontSize: 'var(--stos-fs-12, 12px)',
    backgroundColor: 'var(--stos-bg-muted)',
    border: '1px solid var(--stos-border)',
    borderRadius: 'var(--stos-radius-sm, 6px)',
    padding: 10,
    overflowX: 'auto',
    margin: '0 0 8px',
  },
  '& pre code': { background: 'none', padding: 0 },
  '& blockquote': {
    margin: '0 0 8px',
    paddingLeft: 10,
    borderLeft: '2px solid var(--stos-border-strong)',
    color: 'text.secondary',
  },
  '& a': { color: 'primary.main' },
};

/**
 * A markdown field that reads as rendered text and edits as rich text (promoted from Mi Retail Workspaces).
 *
 * The editor is the SDK's `TextEditor` (Tiptap) with `outputFormat="markdown"`, so what is persisted stays plain
 * markdown, legible from the API and any other client, while the person writing gets a real editor. `quiet` reads as
 * its content until reached for; `labelInline` puts the label inside the box, on the toolbar's line, so the block keeps
 * one shape whether or not the toolbar is showing. Copy comes from `labels` (RICH_TEXT_FIELD_LABELS).
 */
function RichTextField({
  value,
  placeholder,
  disabled = false,
  onSave,
  onChange,
  alwaysEditing = false,
  label,
  labelInline = false,
  onEditingChange,
  saveRef,
  cancelRef,
  minRows = 4,
  maxRows = 16,
  // `fill` takes whatever the column offers; `reserveHeight` is the floor when there is no column to fill.
  fill = false,
  reserveHeight,
  // The host may already own the Save/Cancel pair; repeating it inside the field is noise.
  hideActions = false,
  quiet = false,
  labels,
  locale = 'en',
  sx = {},
}) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const text = resolveRichTextFieldLabels(labels, locale);

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [isEditing, setIsEditing] = useState(alwaysEditing);
  const [isSaving, setIsSaving] = useState(false);
  // Tiptap is uncontrolled here: discarding a draft means seeding a fresh editor.
  const [resetKey, setResetKey] = useState(0);
  const [labelSpace, setLabelSpace] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const placeholderText = placeholder ?? text.placeholder;
  const boxRef = useRef(null);
  const labelRef = useRef(null);
  const draftRef = useRef(value || '');
  const dirtyRef = useRef(false);
  const html = useMemo(() => markdownToHtml(value), [value]);
  // Seeded once per edit session: feeding the editor on every keystroke would remount it and eat the caret.
  const seedRef = useRef(alwaysEditing ? encodeURIComponent(markdownToHtml(value || '')) : null);
  const seed = seedRef.current || '';
  const editorId = useMemo(() => `rich-text-${Math.random().toString(36).slice(2, 9)}`, []);
  // Markdown does not survive a round-trip byte for byte, so the editor's first emission, not the stored value, is
  // what an untouched field looks like.
  const baselineRef = useRef(null);
  const titled = Boolean(labelInline && label);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const normalize = (content) => String(content || '').replace(/\r\n/g, '\n').trim();

  const setDirty = (next) => {
    if (dirtyRef.current === next) {
      return;
    }
    dirtyRef.current = next;
    onEditingChange?.(next);
  };

  const open = () => {
    if (disabled) {
      return;
    }
    draftRef.current = value || '';
    seedRef.current = encodeURIComponent(markdownToHtml(value || ''));
    setIsEditing(true);
    onEditingChange?.(true);
  };

  const save = async () => {
    const next = draftRef.current;
    setIsSaving(true);
    if (next !== (value || '')) {
      await onSave?.(next);
    }
    setIsSaving(false);

    if (alwaysEditing) {
      // The editor keeps the text it already holds; only the baseline moves.
      baselineRef.current = normalize(next);
      setDirty(false);
      return;
    }

    seedRef.current = null;
    setIsEditing(false);
    onEditingChange?.(false);
  };

  const cancel = () => {
    if (alwaysEditing) {
      draftRef.current = value || '';
      seedRef.current = encodeURIComponent(markdownToHtml(value || ''));
      baselineRef.current = null;
      setDirty(false);
      setResetKey((count) => count + 1);
      return;
    }

    seedRef.current = null;
    setIsEditing(false);
    onEditingChange?.(false);
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  // The toolbar gives up as much room on its left as the inline label takes, whatever the label says.
  useLayoutEffect(() => {
    if (!titled || !labelRef.current) {
      return;
    }
    setLabelSpace(Math.ceil(labelRef.current.getBoundingClientRect().width) + LABEL_GAP);
  }, [titled, label, isEditing]);

  // A field that is merely present must not take the caret. Tiptap focuses itself once it mounts, from a child effect
  // that runs before this one, and on a cold load its module arrives late, so a fixed window misses it: watch until
  // the focus shows up, hand it back once, and stand down the moment the person reaches for the field.
  useLayoutEffect(() => {
    if (!alwaysEditing) {
      return undefined;
    }

    const box = boxRef.current;
    if (!box) {
      return undefined;
    }

    let done = false;
    const armedAt = performance.now();

    // The click that opened the modal lands here too; only a press after the modal settled is someone reaching in.
    const standDown = () => {
      if (performance.now() - armedAt < 400) {
        return;
      }
      done = true;
    };

    box.addEventListener('pointerdown', standDown, true);
    box.addEventListener('keydown', standDown, true);

    const poll = window.setInterval(() => {
      if (done) {
        window.clearInterval(poll);
        return;
      }
      const focused = document.activeElement;
      if (!focused || !box.contains(focused)) {
        return;
      }
      if (typeof focused.blur === 'function') {
        focused.blur();
      }
      done = true;
      window.clearInterval(poll);
    }, 50);

    const giveUp = window.setTimeout(() => {
      done = true;
      window.clearInterval(poll);
    }, 15000);

    return () => {
      window.clearInterval(poll);
      window.clearTimeout(giveUp);
      box.removeEventListener('pointerdown', standDown, true);
      box.removeEventListener('keydown', standDown, true);
    };
  }, [alwaysEditing, resetKey]);

  if (saveRef) {
    saveRef.current = save;
  }
  if (cancelRef) {
    cancelRef.current = cancel;
  }

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  // `disabled` outranks `alwaysEditing`: a field that cannot save reads as rendered text, with no editor over it.
  if (disabled || (!isEditing && !alwaysEditing)) {
    return (
      <Box
        onClick={open}
        title={disabled ? undefined : text.clickToEdit}
        sx={{
          borderRadius: 'var(--stos-radius-sm, 6px)',
          cursor: disabled ? 'default' : 'text',
          minHeight: reserveHeight || 24,
          ...(fill ? { flex: 1, minHeight: 0 } : {}),
          mx: -1,
          px: 1,
          py: 0.5,
          border: 1,
          borderColor: 'transparent',
          transition: 'border-color 120ms ease-in-out',
          '&:hover': disabled ? undefined : { borderColor: 'divider' },
          ...sx,
        }}
      >
        {value ? (
          <Box sx={READ_STYLES} dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <Typography variant="body1" sx={{ color: 'text.tertiary' }}>
            {disabled ? text.empty : placeholderText}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ ...(fill ? { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 } : {}), ...sx }}>
      {label && !labelInline && (
        <Typography variant="overline" sx={{ display: 'block', color: 'text.tertiary', mb: 0.5 }}>
          {label}
        </Typography>
      )}

      <Box
        ref={boxRef}
        className={['stos-rich-text', quiet ? 'stos-rich-text--quiet' : '', titled ? 'stos-rich-text--titled' : '']
          .filter(Boolean)
          .join(' ')}
        // Typing is the one signal Tiptap cannot swallow: toolbar commands go through the model, keystrokes come here.
        onInput={alwaysEditing ? () => setDirty(true) : undefined}
        style={labelSpace ? { '--stos-rich-text-label-space': `${labelSpace}px` } : undefined}
        sx={{
          position: 'relative',
          border: 1,
          borderColor: quiet ? 'transparent' : 'divider',
          transition: 'border-color 120ms ease-in-out',
          ...(quiet
            ? {
                '&:hover': { borderColor: 'divider' },
                '&:focus-within': { borderColor: 'primary.main' },
              }
            : {}),
          borderRadius: 'var(--stos-radius-sm, 6px)',
          overflow: 'auto',
          minHeight: reserveHeight ? reserveHeight - 48 : undefined,
          ...(fill ? { flex: 1, minHeight: 0 } : {}),
        }}
      >
        {titled && (
          <Typography ref={labelRef} variant="overline" className="stos-rich-text__label" sx={{ color: 'text.tertiary' }}>
            {label}
          </Typography>
        )}

        <TextEditor
          key={`${editorId}-${resetKey}`}
          id={editorId}
          modelraw={seed}
          outputFormat="markdown"
          syncMode="uncontrolled"
          autoFocus={!alwaysEditing}
          minRows={minRows}
          maxRows={maxRows}
          toolbarOptions={TOOLBAR_OPTIONS}
          onModelChange={(data) => {
            const next = decodeURIComponent(data?.model || '');
            draftRef.current = next;
            onChange?.(next);

            if (!alwaysEditing) {
              return;
            }
            if (baselineRef.current === null) {
              baselineRef.current = normalize(next);
              return;
            }
            if (normalize(next) !== baselineRef.current) {
              setDirty(true);
            }
          }}
        />
      </Box>

      {!alwaysEditing && !hideActions && (
        <Box sx={{ display: 'flex', gap: 1, mt: 1, flexShrink: 0 }}>
          <Button variant="contained" onClick={save} disabled={isSaving}>
            {text.save}
          </Button>
          <Button variant="text" onClick={cancel} disabled={isSaving}>
            {text.cancel}
          </Button>
        </Box>
      )}
    </Box>
  );
}

export default RichTextField;
