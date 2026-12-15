// Node module-resolution hooks so check.mjs can import the REAL apps/admin/middleware.ts.
//
// Two things stand between Node and that file:
//   1. `./lib/admin-access` has no extension (TypeScript style). Node ESM needs one.
//   2. `next-auth/jwt` and `next/server` are bare specifiers that do not resolve from a
//      plain Node process in this pnpm workspace.
// Type stripping itself is native in Node >= 22.18, so no transpiler is involved.
//
// FV_ALIAS (JSON, set by check.mjs) maps a bare specifier to an absolute file path.

import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ALIAS = JSON.parse(process.env.FV_ALIAS ?? '{}');

export async function resolve(specifier, context, next) {
  if (ALIAS[specifier]) {
    return { url: pathToFileURL(ALIAS[specifier]).href, shortCircuit: true };
  }

  if (specifier.startsWith('.') && !path.extname(specifier) && context.parentURL?.startsWith('file:')) {
    const base = path.dirname(fileURLToPath(context.parentURL));
    for (const ext of ['.ts', '.tsx', '.mts', '.js']) {
      const candidate = path.resolve(base, specifier + ext);
      if (existsSync(candidate)) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
  }

  return next(specifier, context);
}
