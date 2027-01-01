import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appendVersionToProject,
  createNewProject,
  deriveProjectTitle,
  loadActiveProjectId,
  loadProjects,
  saveActiveProjectId,
  saveProjects,
} from '@/lib/storage';

const KEY = 'prompt2app_projects_v2';
let store: Map<string, string>;
let quota: number;

beforeEach(() => {
  store = new Map();
  quota = Number.POSITIVE_INFINITY;
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (value.length > quota) throw new Error('QuotaExceededError');
        store.set(key, value);
      },
      removeItem: (key: string) => store.delete(key),
    },
  });
});

function project(prompt: string, code = '<html></html>') {
  return createNewProject({ prompt, code, model: 'openai/gpt-oss-120b' });
}

describe('deriveProjectTitle', () => {
  it.each([
    ['Build a todo list', 'Todo list'],
    ['create the best app', 'Best app'],
    ['make animals dance', 'Animals dance'],
    ['generate theme colors', 'Theme colors'],
    ['   ', 'Untitled App'],
  ])('turns %j into %j', (prompt, title) => {
    expect(deriveProjectTitle(prompt)).toBe(title);
  });

  it('shortens long titles', () => {
    expect(deriveProjectTitle('x'.repeat(100))).toHaveLength(45);
  });
});

describe('loadProjects', () => {
  it('reads back what was saved', () => {
    const saved = [project('todo list')];
    saveProjects(saved);
    expect(loadProjects()).toEqual(saved);
  });

  it.each(['', 'not json', '{}', 'null'])('returns [] for %j', (raw) => {
    store.set(KEY, raw);
    expect(loadProjects()).toEqual([]);
  });

  it('skips projects with a broken version anywhere in the list', () => {
    const good = project('good');
    const broken = { ...project('bad'), versions: [...good.versions, null] };
    store.set(KEY, JSON.stringify([broken, good]));
    expect(loadProjects()).toEqual([good]);
  });
});

describe('saveProjects', () => {
  it('keeps at most 25 projects and 15 versions', () => {
    let big = project('big');
    for (let i = 0; i < 20; i += 1) {
      big = appendVersionToProject(big, {
        prompt: `edit ${i}`,
        code: '<html></html>',
        model: 'openai/gpt-oss-20b',
      });
    }
    saveProjects([big, ...Array.from({ length: 30 }, () => project('x'))]);
    const loaded = loadProjects();
    expect(loaded).toHaveLength(25);
    expect(loaded[0].versions).toHaveLength(15);
    expect(loaded[0].versions.at(-1)?.versionNumber).toBe(21);
  });

  it('drops the oldest projects when the quota is exceeded', () => {
    const projects = ['a', 'b', 'c'].map((p) => project(p, 'x'.repeat(1000)));
    quota = JSON.stringify(projects.slice(0, 2)).length;
    saveProjects(projects);
    expect(loadProjects().map((p) => p.id)).toEqual([
      projects[0].id,
      projects[1].id,
    ]);
  });
});

describe('active project id', () => {
  it('is saved and cleared', () => {
    saveActiveProjectId('abc');
    expect(loadActiveProjectId()).toBe('abc');
    saveActiveProjectId(null);
    expect(loadActiveProjectId()).toBeNull();
  });
});
