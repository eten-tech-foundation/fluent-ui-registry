import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';

import {
  Code,
  ComponentPreview,
  Preview,
  PreviewSection,
  PreviewStack,
} from '@/components/docs/component-preview';
import { InstallTabs } from '@/components/docs/install-tabs';
import { PlatformIndex } from '@/components/docs/platform-index';
import { PropsTable } from '@/components/docs/props-table';
import { HueRoles } from '@/components/docs/hue-roles';
import { RampStrip, TokenSwatches } from '@/components/docs/token-swatch';
import { TypeSpecimen } from '@/components/docs/type-specimen';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Tabs,
    Tab,
    Steps,
    Step,
    ComponentPreview,
    Preview,
    Code,
    PreviewStack,
    PreviewSection,
    InstallTabs,
    PropsTable,
    PlatformIndex,
    TokenSwatches,
    HueRoles,
    RampStrip,
    TypeSpecimen,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
