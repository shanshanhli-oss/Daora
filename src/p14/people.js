import { tr } from '../platform/format.js';
import { RELATIONS } from '../p13/store.js';
export const relationTagFor = (value) => { const pair = RELATIONS.find(([zh]) => zh === value) || RELATIONS[0]; return `<span class="relation-tag" data-relation="${pair[0]}">${tr(pair[0], pair[1])}</span>`; };
