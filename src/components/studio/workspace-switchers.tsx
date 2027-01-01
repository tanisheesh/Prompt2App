'use client';

import { Monitor, Smartphone, Tablet } from 'lucide-react';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import type { ViewportMode, WorkspaceTab } from '@/lib/types';

interface SwitcherProps<T> {
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
}

const TAB_OPTIONS: readonly SegmentedOption<WorkspaceTab>[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
  { value: 'split', label: 'Split', className: 'hidden lg:inline-flex' },
];

const VIEWPORT_OPTIONS: readonly SegmentedOption<ViewportMode>[] = [
  {
    value: 'desktop',
    label: 'Desktop',
    title: 'Desktop full width',
    icon: Monitor,
    labelClassName: 'hidden xl:inline',
  },
  {
    value: 'tablet',
    label: 'Tablet',
    title: 'Tablet (768px)',
    icon: Tablet,
    labelClassName: 'hidden xl:inline',
  },
  {
    value: 'mobile',
    label: 'Mobile',
    title: 'Mobile (390px)',
    icon: Smartphone,
    labelClassName: 'hidden xl:inline',
  },
];

export function TabSwitcher({
  value,
  onChange,
  compact = false,
}: SwitcherProps<WorkspaceTab>) {
  return (
    <SegmentedControl
      label="Workspace view"
      value={value}
      options={TAB_OPTIONS}
      onChange={onChange}
      className={compact ? 'h-7' : undefined}
      optionClassName={compact ? 'py-0.5' : 'px-3'}
    />
  );
}

export function ViewportSwitcher({
  value,
  onChange,
  compact = false,
}: SwitcherProps<ViewportMode>) {
  return (
    <SegmentedControl
      label="Preview size"
      value={value}
      options={VIEWPORT_OPTIONS}
      onChange={onChange}
      className={compact ? 'h-7' : undefined}
      optionClassName={compact ? 'h-6 px-1.5 py-0' : undefined}
    />
  );
}
