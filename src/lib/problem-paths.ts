import type { ProblemDefinition } from '../types';

export function getProblemRoute(problem: Pick<ProblemDefinition, 'id' | 'slug'>) {
  return `/problems/${problem.id}-${problem.slug}`;
}

export function getProblemIdFromRouteParam(value: string | undefined) {
  if (!value) {
    return null;
  }

  const [id] = value.split('-');
  return id || null;
}
