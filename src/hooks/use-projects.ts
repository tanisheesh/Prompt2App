'use client';

import { useCallback, useState } from 'react';
import {
  loadActiveProjectId,
  loadProjects,
  saveActiveProjectId,
  saveProjects,
} from '@/lib/storage';
import type { AppVersion, ProjectItem } from '@/lib/types';

function findActiveVersion(project: ProjectItem | null): AppVersion | null {
  if (!project) return null;
  return (
    project.versions.find((v) => v.id === project.currentVersionId) ??
    project.versions[project.versions.length - 1] ??
    null
  );
}

/** Saved projects and the open one, mirrored to `localStorage` on every change. */
export function useProjects() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  const openProject = useCallback((id: string | null) => {
    setActiveProjectId(id);
    saveActiveProjectId(id);
  }, []);

  /** Loads the list and returns it, so the caller can pick what to open. */
  const hydrate = useCallback((): ProjectItem[] => {
    const stored = loadProjects();
    setProjects(stored);
    return stored;
  }, []);

  const restoreLastOpened = useCallback((stored: ProjectItem[]) => {
    const id = loadActiveProjectId();
    if (id && stored.some((p) => p.id === id)) setActiveProjectId(id);
  }, []);

  const updateProjects = useCallback(
    (updater: (prev: ProjectItem[]) => ProjectItem[]) => {
      setProjects((prev) => {
        const next = updater(prev);
        saveProjects(next);
        return next;
      });
    },
    []
  );

  /** Saves a new or changed project at the top of the list and opens it. */
  const saveProject = useCallback(
    (project: ProjectItem) => {
      updateProjects((prev) => [
        project,
        ...prev.filter((p) => p.id !== project.id),
      ]);
      openProject(project.id);
    },
    [openProject, updateProjects]
  );

  const deleteProject = (id: string) => {
    updateProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) openProject(null);
  };

  const clearProjects = () => {
    updateProjects(() => []);
    openProject(null);
  };

  const selectVersion = (versionId: string) => {
    updateProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId ? { ...p, currentVersionId: versionId } : p
      )
    );
  };

  return {
    projects,
    activeProject,
    activeVersion: findActiveVersion(activeProject),
    hydrate,
    restoreLastOpened,
    openProject,
    saveProject,
    deleteProject,
    clearProjects,
    selectVersion,
  };
}
