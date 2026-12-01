import { resolveLabels } from '../shared/labels.helpers.js';

export const RICH_TEXT_FIELD_LABELS = Object.freeze({
  en: {
    placeholder: 'Add details',
    clickToEdit: 'Click to edit',
    empty: 'No details',
    save: 'Save',
    cancel: 'Cancel',
  },
  es: {
    placeholder: 'Agrega detalles',
    clickToEdit: 'Clic para editar',
    empty: 'Sin detalle',
    save: 'Guardar',
    cancel: 'Cancelar',
  },
  zh: {
    placeholder: '添加详细信息',
    clickToEdit: '点击编辑',
    empty: '暂无详细信息',
    save: '保存',
    cancel: '取消',
  },
});

export const resolveRichTextFieldLabels = (labels, locale = 'en') =>
  resolveLabels(RICH_TEXT_FIELD_LABELS, labels, locale);
