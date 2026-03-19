import type { Env } from './types';

export function getDB(env: Env) {
  return env.DB;
}
