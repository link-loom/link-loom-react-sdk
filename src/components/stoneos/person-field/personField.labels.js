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
});

export const resolvePersonFieldLabels = (labels, locale = 'en') => resolveLabels(PERSON_FIELD_LABELS, labels, locale);
