import { cloudflare } from '@cloudflare/vite-plugin';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import vinext from 'vinext';
import { defineConfig } from 'vite';

// Packages the SSR dep optimizer must keep as shared entries (never inlined).
const SHARED_SSR_DEPS = /^(react|react-dom|scheduler)(\/|$)/;

// Root folder of the package a file belongs to, e.g. .../node_modules/@scope/name
function packageRoot(file: string): string | null {
  const normalized = file.replace(/\\/g, '/');
  const match = normalized.match(/^(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)/);
  return match ? match[1] : null;
}

// Package roots reachable from kbar; grows as its dependency tree is resolved.
const kbarTree = new Set<string>();

export default defineConfig({
  resolve: {
    alias: {
      '@/lib/content': fileURLToPath(
        new URL('./lib/content.vite.ts', import.meta.url)
      ),
    },
  },
  environments: {
    ssr: {
      optimizeDeps: {
        // kbar ships CommonJS only. In dev the SSR environment runs inside
        // workerd, which cannot evaluate raw CJS, so it must be pre-bundled.
        include: ['kbar'],
        rolldownOptions: {
          plugins: [
            {
              // Under pnpm, kbar's own dependencies (react-virtual,
              // @radix-ui/react-portal, ...) are not resolvable from the
              // project root, so the optimizer leaves them as external
              // `require()` calls. workerd has no `require`, so resolve them
              // from the importing package and bundle them into kbar's chunk.
              name: 'ssr-bundle-kbar-deps',
              resolveId(id: string, importer?: string) {
                if (!importer) return;
                const importerRoot = packageRoot(importer);
                if (!importerRoot) return;
                if (/\/node_modules\/kbar$/.test(importerRoot)) {
                  kbarTree.add(importerRoot);
                }
                if (!kbarTree.has(importerRoot)) return;
                if (id.startsWith('.') || id.startsWith('\0')) return;
                if (SHARED_SSR_DEPS.test(id)) return;
                try {
                  const resolved = createRequire(importer).resolve(id);
                  const resolvedRoot = packageRoot(resolved);
                  if (resolvedRoot) kbarTree.add(resolvedRoot);
                  return resolved;
                } catch {
                  return;
                }
              },
            },
          ],
        },
      },
    },
  },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
  ],
});
