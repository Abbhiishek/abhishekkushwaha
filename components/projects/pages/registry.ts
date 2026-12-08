import type { Project } from '@/lib/types';
import type { ComponentType } from 'react';
import CodeCommunityMusic from './CodeCommunityMusic';
import DevResume from './DevResume';
import HeyMibo from './HeyMibo';
import HyrecruitAI from './HyrecruitAI';
import Kabootr from './Kabootr';
import MockMentor from './MockMentor';
import Nuvyam from './Nuvyam';
import Todoska from './Todoska';
import VaaniFlow from './VaaniFlow';
import Wiidgets from './Wiidgets';

/**
 * Each project's own page, by slug. Pages are designed per product; they
 * share only the small parts in ../kit.tsx and ../frames.tsx.
 */
export const projectPages: Record<
  string,
  ComponentType<{ project: Project }>
> = {
  mockmentor: MockMentor,
  nuvyam: Nuvyam,
  vaaniflow: VaaniFlow,
  hyrecruitai: HyrecruitAI,
  heymibo: HeyMibo,
  kabootr: Kabootr,
  devresume: DevResume,
  wiidgets: Wiidgets,
  todoska: Todoska,
  'code-community-music': CodeCommunityMusic,
};
