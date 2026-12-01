import { resolveLabels } from '../shared/labels.helpers.js';

export const PERSON_FIELD_LABELS = Object.freeze({
  en: {
    label: 'Person',
    placeholder: 'Search people',
    me: 'Me',
    meLower: 'me',
    noMatch: 'No matches',
    loading: 'Loading people…',
    unknownPerson: 'Unknown person',
  },
  es: {
    label: 'Persona',
    placeholder: 'Buscar personas',
    me: 'Yo',
    meLower: 'yo',
    noMatch: 'Sin coincidencias',
    loading: 'Cargando personas…',
    unknownPerson: 'Persona desconocida',
  },
  zh: {
    label: '人员',
    placeholder: '搜索人员',
    me: '我',
    meLower: '我',
    noMatch: '没有匹配项',
    loading: '正在加载人员…',
    unknownPerson: '未知人员',
  },
});

export const resolvePersonFieldLabels = (labels, locale = 'en') => resolveLabels(PERSON_FIELD_LABELS, labels, locale);
