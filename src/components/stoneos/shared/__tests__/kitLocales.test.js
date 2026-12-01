import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DATA_TABLE_LABELS, resolveDataTableLabels } from '../../data-table/dataTable.labels.js';
import {
  FLOOR_PLAN_CANVAS_LABELS,
  resolveFloorPlanLabels,
} from '../../floor-plan-canvas/floorPlan.labels.js';
import { LIST_SURFACE_LABELS, resolveListLabels } from '../../list/listSurface.labels.js';
import {
  PERSON_FIELD_LABELS,
  resolvePersonFieldLabels,
} from '../../person-field/personField.labels.js';
import { ROW_ACTION_LABELS } from '../../record/row-actions.helpers.js';
import {
  RICH_TEXT_FIELD_LABELS,
  resolveRichTextFieldLabels,
} from '../../rich-text/richTextField.labels.js';

const LOCALES = ['en', 'es', 'zh'];

const KITS = {
  DATA_TABLE_LABELS,
  FLOOR_PLAN_CANVAS_LABELS,
  LIST_SURFACE_LABELS,
  PERSON_FIELD_LABELS,
  ROW_ACTION_LABELS,
  RICH_TEXT_FIELD_LABELS,
};

const placeholdersOf = (text) => (String(text).match(/\{\w+\}/g) || []).sort();

describe('kit dictionaries', () => {
  Object.entries(KITS).forEach(([name, dictionaries]) => {
    it(`${name} ships every locale with the keys and placeholders of English`, () => {
      assert.deepEqual(Object.keys(dictionaries).sort(), [...LOCALES].sort(), name);

      LOCALES.forEach((locale) => {
        assert.deepEqual(
          Object.keys(dictionaries[locale]).sort(),
          Object.keys(dictionaries.en).sort(),
          locale,
        );

        Object.entries(dictionaries.en).forEach(([key, english]) => {
          const text = dictionaries[locale][key];
          assert.equal(typeof text, 'string', `${locale} ${key}`);
          assert.notEqual(text.trim(), '', `${locale} ${key}`);
          assert.deepEqual(placeholdersOf(text), placeholdersOf(english), `${locale} ${key}`);
        });
      });
    });

    it(`${name} writes Chinese with no Latin words but placeholders and the ID abbreviation`, () => {
      Object.entries(dictionaries.zh).forEach(([key, text]) => {
        assert.notEqual(text, dictionaries.en[key], key);
        assert.doesNotMatch(text.replace(/\{\w+\}/g, '').replace(/\bID\b/g, ''), /[A-Za-z]/, key);
      });
    });
  });
});

describe('kit resolvers', () => {
  it('read the Chinese labels from a zh-CN locale', () => {
    assert.equal(resolveListLabels(undefined, 'zh-CN').filteredEmptyTitle, '没有结果');
    assert.equal(resolveDataTableLabels({}, 'zh-CN').expandAll, '全部展开');
    assert.equal(resolveFloorPlanLabels({}, 'zh-Hans').zoomIn, '放大');
    assert.equal(resolvePersonFieldLabels(undefined, 'zh_CN').placeholder, '搜索人员');
    assert.equal(resolveRichTextFieldLabels(undefined, 'zh').cancel, '取消');
  });

  it('put the overrides of the app on top of the Chinese labels', () => {
    const labels = resolvePersonFieldLabels({ placeholder: '查找同事' }, 'zh-CN');

    assert.equal(labels.placeholder, '查找同事');
    assert.equal(labels.unknownPerson, '未知人员');
  });
});
