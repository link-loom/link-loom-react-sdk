import { resolveLabels } from '../shared/labels.helpers.js';

export const DATA_TABLE_LABELS = Object.freeze({
  en: Object.freeze({
    addRow: 'Add task',
    addChildPlaceholder: 'Subtask name',
    ungrouped: 'No status',
    empty: 'Nothing here',
    emptyHint: 'When there are records, they show up in this list.',
    expandGroup: 'Expand this group',
    collapseGroup: 'Collapse this group',
    groupOptions: 'Group options',
    collapseAll: 'Collapse all',
    expandAll: 'Expand all',
    editStages: 'Edit statuses',
  }),
  es: Object.freeze({
    addRow: 'Agregar tarea',
    addChildPlaceholder: 'Nombre de la subtarea',
    ungrouped: 'Sin estado',
    empty: 'Nada por aquí',
    emptyHint: 'Cuando haya registros, aparecerán en esta lista.',
    expandGroup: 'Expandir este grupo',
    collapseGroup: 'Contraer este grupo',
    groupOptions: 'Opciones del grupo',
    collapseAll: 'Contraer todo',
    expandAll: 'Expandir todo',
    editStages: 'Editar estados',
  }),
  zh: Object.freeze({
    addRow: '添加任务',
    addChildPlaceholder: '子任务名称',
    ungrouped: '无状态',
    empty: '暂无内容',
    emptyHint: '有记录时，会显示在此列表中。',
    expandGroup: '展开此分组',
    collapseGroup: '收起此分组',
    groupOptions: '分组选项',
    collapseAll: '全部收起',
    expandAll: '全部展开',
    editStages: '编辑状态',
  }),
});

export const resolveDataTableLabels = (overrides, locale) => resolveLabels(DATA_TABLE_LABELS, overrides, locale);
