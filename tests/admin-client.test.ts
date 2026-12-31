import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('server-only admin client', () => {
  it('is marked server-only and cannot be imported from client code', () => {
    const adminPath = path.resolve(process.cwd(), 'src/lib/supabase/admin.ts');
    const adminSource = fs.readFileSync(adminPath, 'utf8');
    expect(adminSource).toContain("import 'server-only'");

    const sourceFiles = collectSourceFiles(path.resolve(process.cwd(), 'src'));
    for (const file of sourceFiles) {
      if (file === adminPath) continue;
      const source = fs.readFileSync(file, 'utf8');
      const importsAdmin = /(?:from\s+['"][^'"]*supabase\/admin['"]|import\(['"][^'"]*supabase\/admin['"]\))/m.test(source);
      if (importsAdmin) {
        expect(source).not.toContain("'use client'");
        expect(source).not.toContain('"use client"');
      }
    }
  });
});

function collectSourceFiles(directory: string): string[] {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSourceFiles(entryPath);
    return /\.(ts|tsx|js|jsx)$/.test(entry.name) ? [entryPath] : [];
  });
}
