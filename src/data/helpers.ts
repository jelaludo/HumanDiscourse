import type { Phase } from './types';
export const scatterX = (p: Phase) => p.axes.structure;
export const scatterY = (p: Phase) => p.axes.truth;
export const scatterR = (p: Phase) => p.axes.permanence;
