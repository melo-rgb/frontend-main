
import { anomeOneConfig } from './anome-one';
import { template1Config } from './template-1';
import { template2Config } from './template-2';
import { template3Config } from './template-3';
import { templateAnomeOneConfig } from './template-anome-one';
import type { ProjectConfig } from '@/types/project-engine';

export const ConfigMap: Record<string, ProjectConfig> = {
    'anome-one': anomeOneConfig,
    'template-1': template1Config,
    'template-2': template2Config,
    'template-3': template3Config,
    'template-anome-one': templateAnomeOneConfig,
};

export function getProjectConfig(id: string): ProjectConfig | null {
    return ConfigMap[id] || null;
}
