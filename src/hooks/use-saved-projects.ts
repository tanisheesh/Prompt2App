'use client';

import { useEffect, useState } from 'react';
import { loadProjects } from '@/lib/storage';
import type { ProjectItem } from '@/lib/types';

/** Read-only list of saved projects, empty until the browser storage is read. */
export function useSavedProjects(): ProjectItem[] {
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  useEffect(() => {
    setProjects(loadProjects());
  }, []);

  return projects;
}
