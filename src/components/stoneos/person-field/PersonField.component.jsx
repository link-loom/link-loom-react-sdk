import React, { useMemo } from 'react';
import { Autocomplete, Box, Chip, TextField, Typography } from '@mui/material';
import AssigneeAvatars from '../assignee-avatars/AssigneeAvatars.component.jsx';
import { STOS_QUIET_FIELD_SX } from '../quiet-field/quietField.constants.js';
import { resolvePersonFieldLabels } from './personField.labels.js';

const looksLikeIdentity = (text) => /^(user|veripass)-/.test(String(text || ''));

const avatarOf = (person) => [{ name: person.display_name, identity: person.identity, avatarUrl: person.avatarUrl }];

/**
 * A field that holds one person (promoted from Mi Retail Workspaces): `value` is an identity and
 * `onChange(identity, person)` gives both. The host injects the directory: `people`
 * (`[{ identity, display_name, avatarUrl }]`), `me` and `loading`; the kit never fetches. "Me" is one click away.
 *
 * `valueSnapshot` (`{ identity, display_name | name }`) is what the record stored. It names the person when the
 * directory cannot (somebody who left, or a reader who cannot look people up); a person nothing can name reads as
 * `labels.unknownPerson`, never as an empty field. `scopeIdentities` limits the options (`null` = everybody,
 * `[]` = nobody). `quiet` is the band's quiet field, with its label kept for assistive technology only.
 */
function PersonField({
  value,
  valueSnapshot = null,
  people = [],
  me = null,
  loading = false,
  scopeIdentities = null,
  onChange,
  label,
  placeholder,
  allowEmpty = true,
  meShortcut = true,
  disabled = false,
  autoFocus = false,
  quiet = false,
  size = 'small',
  fullWidth = true,
  labels,
  locale = 'en',
  sx = {},
}) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const text = resolvePersonFieldLabels(labels, locale);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const fieldLabel = label ?? text.label;
  const placeholderText = placeholder ?? text.placeholder;

  const options = useMemo(() => {
    const list = [...people];
    if (me?.identity && me?.display_name && !list.some((person) => person.identity === me.identity)) {
      list.unshift({ identity: me.identity, display_name: me.display_name, avatarUrl: me.avatarUrl || null });
    }
    const sorted = list.sort((first, second) => first.display_name.localeCompare(second.display_name, locale));

    if (!Array.isArray(scopeIdentities)) {
      return sorted;
    }

    return sorted.filter((person) => scopeIdentities.includes(person.identity));
  }, [people, me, scopeIdentities, locale]);

  const selected = useMemo(() => {
    if (!value) {
      return null;
    }

    const known = options.find((person) => person.identity === value);
    if (known) {
      return known;
    }

    const stored = valueSnapshot?.display_name || valueSnapshot?.name || null;
    if (stored && !looksLikeIdentity(stored)) {
      return { identity: value, display_name: stored };
    }

    return { identity: value, display_name: text.unknownPerson };
  }, [value, valueSnapshot, options, text]);

  const isMe = Boolean(me?.identity) && value === me.identity;
  const showMeShortcut =
    meShortcut &&
    !disabled &&
    Boolean(me?.identity) &&
    !isMe &&
    (!Array.isArray(scopeIdentities) || scopeIdentities.includes(me.identity));

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', ...sx }}>
      <Autocomplete
        size={size}
        fullWidth={fullWidth}
        // A flex item sizes to its content unless told otherwise: without this the field collapses to the name.
        sx={{ flex: 1, minWidth: 0, ...(quiet ? STOS_QUIET_FIELD_SX : {}) }}
        disabled={disabled}
        loading={loading}
        options={options}
        value={selected}
        disableClearable={!allowEmpty}
        openOnFocus
        autoHighlight
        getOptionLabel={(option) => option?.display_name || ''}
        isOptionEqualToValue={(option, candidate) => option?.identity === candidate?.identity}
        onChange={(event, person) => onChange?.(person?.identity || null, person || null)}
        noOptionsText={text.noMatch}
        loadingText={text.loading}
        renderOption={(props, option) => {
          const { key, ...optionProps } = props;
          return (
            <Box
              component="li"
              {...optionProps}
              key={option.identity}
              sx={{ display: 'flex', gap: 1, alignItems: 'center' }}
            >
              <AssigneeAvatars people={avatarOf(option)} size={22} />
              <Typography variant="body1" noWrap>
                {option.display_name}
              </Typography>
              {me?.identity === option.identity && (
                <Typography variant="caption" sx={{ color: 'text.tertiary', ml: 'auto' }}>
                  {text.meLower}
                </Typography>
              )}
            </Box>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={quiet ? undefined : fieldLabel}
            placeholder={placeholderText}
            autoFocus={autoFocus}
            inputProps={quiet ? { ...params.inputProps, 'aria-label': fieldLabel } : params.inputProps}
            InputProps={{
              ...params.InputProps,
              startAdornment: selected ? (
                <Box sx={{ display: 'inline-flex', ml: 0.5, mr: 0.5 }}>
                  <AssigneeAvatars people={avatarOf(selected)} size={20} />
                </Box>
              ) : null,
            }}
          />
        )}
      />

      {showMeShortcut && (
        <Chip
          size="small"
          label={text.me}
          variant="outlined"
          onClick={() =>
            onChange?.(me.identity, {
              identity: me.identity,
              display_name: me.display_name,
              avatarUrl: me.avatarUrl || null,
            })
          }
          sx={{ flexShrink: 0 }}
        />
      )}
    </Box>
  );
}

export default PersonField;
