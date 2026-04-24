import type { ProjectConfig } from '@/types/project-engine';
import { templateAnomeOneConfig } from './template-anome-one';

/**
 * Template 3 — AO layout in current frontend_new runtime
 * Access via: /quest/template-3
 */
export const template3Config: ProjectConfig = {
    ...templateAnomeOneConfig,
    id: 'template-3',
};
