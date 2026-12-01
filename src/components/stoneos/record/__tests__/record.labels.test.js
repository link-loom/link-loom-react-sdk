import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LIST_SURFACE_LABELS } from '../../list/listSurface.labels.js';
import { ROW_ACTION_LABELS } from '../row-actions.helpers.js';
import { RECORD_KIT_LABELS, autocompleteLabelsOf, resolveRecordLabels } from '../record.labels.js';

const isObject = (value) => value && typeof value === 'object';

// Every path of a dictionary down to its sentences: 'rowActions.edit', 'list.rowsPerPage', 'save'.
const pathsOf = (dictionary, prefix = '') =>
  Object.entries(dictionary).flatMap(([key, value]) =>
    isObject(value) ? pathsOf(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

const valueAt = (dictionary, path) => path.split('.').reduce((value, key) => value[key], dictionary);

const placeholdersOf = (text) => (String(text).match(/\{\w+\}/g) || []).sort();

const LOCALES = ['en', 'es', 'zh'];
const TRANSLATIONS = ['es', 'zh'];

describe('RECORD_KIT_LABELS', () => {
  it('ships English, Spanish and Chinese', () => {
    assert.deepEqual(Object.keys(RECORD_KIT_LABELS).sort(), [...LOCALES].sort());
  });

  it('has the same keys in every language', () => {
    TRANSLATIONS.forEach((locale) => {
      assert.deepEqual(pathsOf(RECORD_KIT_LABELS[locale]).sort(), pathsOf(RECORD_KIT_LABELS.en).sort(), locale);
    });
  });

  it('has a sentence at every key, in every language', () => {
    LOCALES.forEach((locale) => {
      pathsOf(RECORD_KIT_LABELS[locale]).forEach((path) => {
        const text = valueAt(RECORD_KIT_LABELS[locale], path);
        assert.equal(typeof text, 'string', `${locale} ${path}`);
        assert.notEqual(text.trim(), '', `${locale} ${path}`);
      });
    });
  });

  it('keeps the placeholders of a sentence in its translation', () => {
    TRANSLATIONS.forEach((locale) => {
      pathsOf(RECORD_KIT_LABELS.en).forEach((path) => {
        assert.deepEqual(
          placeholdersOf(valueAt(RECORD_KIT_LABELS[locale], path)),
          placeholdersOf(valueAt(RECORD_KIT_LABELS.en, path)),
          `${locale} ${path}`,
        );
      });
    });
  });

  it('actually translates: no Spanish sentence repeats the English one, but for the shared ones', () => {
    const shared = ['filterOne', 'filterMany'];
    const untranslated = pathsOf(RECORD_KIT_LABELS.en).filter(
      (path) => valueAt(RECORD_KIT_LABELS.es, path) === valueAt(RECORD_KIT_LABELS.en, path),
    );

    assert.deepEqual(untranslated.filter((path) => !shared.includes(path)), []);
  });

  it('actually translates to Chinese: no sentence repeats the English one', () => {
    const untranslated = pathsOf(RECORD_KIT_LABELS.en).filter(
      (path) => valueAt(RECORD_KIT_LABELS.zh, path) === valueAt(RECORD_KIT_LABELS.en, path),
    );

    assert.deepEqual(untranslated, []);
  });

  it('writes Chinese with no Latin words but placeholders and the ID abbreviation', () => {
    pathsOf(RECORD_KIT_LABELS.zh).forEach((path) => {
      const text = valueAt(RECORD_KIT_LABELS.zh, path).replace(/\{\w+\}/g, '').replace(/\bID\b/g, '');
      assert.doesNotMatch(text, /[A-Za-z]/, path);
    });
  });

  it('gathers the labels of the row actions and of the list surface', () => {
    LOCALES.forEach((locale) => {
      assert.equal(RECORD_KIT_LABELS[locale].rowActions, ROW_ACTION_LABELS[locale], locale);
      assert.equal(RECORD_KIT_LABELS[locale].list, LIST_SURFACE_LABELS[locale], locale);
    });
  });

  it('writes Spanish without voseo', () => {
    const voseo = /(?<!\p{L})(vos|tenés|podés|querés|hacé|escribí|elegí|seleccioná|guardá|cerrá)(?!\p{L})/iu;
    pathsOf(RECORD_KIT_LABELS.es).forEach((path) => {
      assert.doesNotMatch(valueAt(RECORD_KIT_LABELS.es, path), voseo, path);
    });
  });
});

describe('ROW_ACTION_LABELS and LIST_SURFACE_LABELS', () => {
  it('have the same keys in every language', () => {
    TRANSLATIONS.forEach((locale) => {
      assert.deepEqual(Object.keys(ROW_ACTION_LABELS[locale]), Object.keys(ROW_ACTION_LABELS.en), locale);
      assert.deepEqual(Object.keys(LIST_SURFACE_LABELS[locale]), Object.keys(LIST_SURFACE_LABELS.en), locale);
    });
  });
});

describe('resolveRecordLabels', () => {
  it('reads the locale, English by default', () => {
    assert.equal(resolveRecordLabels().save, 'Save');
    assert.equal(resolveRecordLabels(undefined, 'es').save, 'Guardar');
    assert.equal(resolveRecordLabels(undefined, 'es-CO').save, 'Guardar');
    assert.equal(resolveRecordLabels(undefined, 'fr').save, 'Save');
  });

  it('reads Chinese from any zh tag, nested labels included', () => {
    const labels = resolveRecordLabels(undefined, 'zh-CN');

    assert.equal(labels.save, '保存');
    assert.equal(resolveRecordLabels(undefined, 'zh-Hans').cancel, '取消');
    assert.equal(resolveRecordLabels(undefined, 'zh_CN').discardTitle, '放弃更改？');
    assert.equal(labels.rowActions.delete, '删除');
    assert.equal(labels.list.filteredEmptyTitle, '没有结果');
  });

  it('puts the overrides of the app on top, nested ones included', () => {
    const labels = resolveRecordLabels({ save: 'Store', rowActions: { edit: 'Change' } }, 'es');

    assert.equal(labels.save, 'Store');
    assert.equal(labels.discard, 'Descartar');
    assert.equal(labels.rowActions.edit, 'Change');
    assert.equal(labels.rowActions.delete, 'Eliminar');
  });
});

describe('autocompleteLabelsOf', () => {
  it('gives MUI the texts of the locale', () => {
    assert.deepEqual(autocompleteLabelsOf(resolveRecordLabels(undefined, 'es')), {
      openText: 'Abrir',
      closeText: 'Cerrar',
      clearText: 'Limpiar',
      loadingText: 'Cargando…',
      noOptionsText: 'Sin coincidencias',
    });
    assert.deepEqual(autocompleteLabelsOf(resolveRecordLabels(undefined, 'zh')), {
      openText: '打开',
      closeText: '关闭',
      clearText: '清除',
      loadingText: '加载中…',
      noOptionsText: '没有匹配项',
    });
  });
});
