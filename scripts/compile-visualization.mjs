#!/usr/bin/env node
/**
 * General-purpose React → self-contained HTML compiler.
 *
 * Takes ANY React TSX visualization component and produces a single HTML file
 * with ZERO external dependencies. React runs INSIDE the HTML — all hooks
 * (useState, useEffect, useRef …) work exactly as they do in the app.
 *
 * What the output contains:
 *   <style>  — Tailwind CSS extracted for only the classes used in the component
 *   <div>    — mount point
 *   <script> — React + ReactDOM (UMD, inlined from node_modules)
 *   <script> — the compiled component + auto-mount + iframe resize observer
 *
 * Usage:
 *   # Single component
 *   node scripts/compile-visualization.mjs src/components/visualizations/skewness-explorer.tsx
 *
 *   # Single component with custom output path
 *   node scripts/compile-visualization.mjs src/components/visualizations/skewness-explorer.tsx --out=public/compiled/skewness.html
 *
 *   # All components in a directory
 *   node scripts/compile-visualization.mjs src/components/visualizations/*.tsx --out-dir=public/compiled/
 */

import { readFileSync, writeFileSync, mkdirSync, statSync } from 'fs'
import { resolve, dirname, basename, extname, join } from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const postcss = require('postcss')
const tailwindcss = require('tailwindcss')

// ── Project paths ──────────────────────────────────────────────────────
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const PROJECT_ROOT = resolve(__dirname, '..')
const REACT_UMD = join(PROJECT_ROOT, 'node_modules/react/umd/react.production.min.js')
const REACT_DOM_UMD = join(PROJECT_ROOT, 'node_modules/react-dom/umd/react-dom.production.min.js')

// ── CLI args ───────────────────────────────────────────────────────────
const args = process.argv.slice(2)
const outDirArg = args.find(a => a.startsWith('--out-dir='))
const outDir = outDirArg ? outDirArg.slice('--out-dir='.length) : 'public/compiled'
const outFileArg = args.find(a => a.startsWith('--out='))
const outFile = outFileArg ? outFileArg.slice('--out='.length) : null
const files = args.filter(a => !a.startsWith('--'))

if (files.length === 0) {
  console.error('Usage:')
  console.error('  node scripts/compile-visualization.mjs <component.tsx> [--out=path.html]')
  console.error('  node scripts/compile-visualization.mjs src/components/visualizations/*.tsx [--out-dir=dir]')
  process.exit(1)
}

// Skip non-component files
const SKIP = ['index.ts', 'index.tsx']

// ── Load React UMD bundles once (shared across all compilations) ───────
console.log('Loading React UMD bundles …')
const reactUMD = readFileSync(REACT_UMD, 'utf-8')
const reactDomUMD = readFileSync(REACT_DOM_UMD, 'utf-8')
console.log(`  react.production.min.js  — ${(reactUMD.length / 1024).toFixed(1)} KB`)
console.log(`  react-dom.production.min.js — ${(reactDomUMD.length / 1024).toFixed(1)} KB\n`)

let compiled = 0
let skipped = 0

// ── Process each file ──────────────────────────────────────────────────
for (const file of files) {
  const name = basename(file)
  if (SKIP.includes(name)) { skipped++; continue }
  if (!['.tsx', '.ts'].includes(extname(file))) { skipped++; continue }

  try {
    await compileComponent(resolve(file))
    compiled++
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}\n`)
    skipped++
  }
}

console.log(`\nDone. ${compiled} compiled, ${skipped} skipped.`)

// ────────────────────────────────────────────────────────────────────────
async function compileComponent(filePath) {
  const name = basename(filePath, extname(filePath))
  console.log(`── ${name} ──`)

  // 1. Read source
  const tsxSource = readFileSync(filePath, 'utf-8')

  // 2. Transpile TSX → JS  (CommonJS format, React.createElement for JSX)
  console.log('  [1/3] Transpiling TSX …')
  const transpiled = ts.transpileModule(tsxSource, {
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      strict: false,
    },
    fileName: basename(filePath),
  })

  // Clean up the JS: remove 'use client' directive
  let componentJS = transpiled.outputText.replace(/['"]use client['"];?\s*/g, '')

  // Find the exported component name(s)
  const exportMatches = [...tsxSource.matchAll(/export\s+const\s+(\w+)/g)]
  const componentName = exportMatches.length > 0 ? exportMatches[0][1] : null
  if (!componentName) {
    throw new Error('No exported component found (expected `export const ComponentName`)')
  }
  console.log(`  Component: ${componentName}`)

  // 3. Extract Tailwind CSS from the source (scans ALL class names, including dynamic ones)
  console.log('  [2/3] Extracting Tailwind CSS …')
  const cssResult = await postcss([
    tailwindcss({
      content: [{ raw: tsxSource, extension: 'tsx' }],
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
          },
        },
      },
      corePlugins: { preflight: true },
    }),
  ]).process('@tailwind base;\n@tailwind utilities;', { from: undefined })

  const css = cssResult.css
  console.log(`  CSS: ${(css.length / 1024).toFixed(1)} KB`)

  // 4. Assemble self-contained HTML
  console.log('  [3/3] Assembling HTML …')

  // Escape </script> inside JS strings to prevent premature tag closing
  const safeReactUMD = reactUMD.replace(/<\/script>/gi, '<\\/script>')
  const safeReactDomUMD = reactDomUMD.replace(/<\/script>/gi, '<\\/script>')
  const safeComponentJS = componentJS.replace(/<\/script>/gi, '<\\/script>')

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${css}
/* Custom controls */
input[type="range"] { -webkit-appearance: none; appearance: none; cursor: pointer; }
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
  background: #06b6d4; border: 2px solid #18181b; box-shadow: 0 1px 3px rgba(0,0,0,.3);
}
input[type="range"]::-moz-range-thumb {
  width: 16px; height: 16px; border-radius: 50%; border: 2px solid #18181b;
  background: #06b6d4; box-shadow: 0 1px 3px rgba(0,0,0,.3);
}
input[type="range"]:focus { outline: none; }
button:focus { outline: none; }
</style>
</head>
<body style="margin:0; padding:0; background:transparent; overflow-x:hidden">

<div id="root"></div>

<!-- React runtime (inlined from node_modules — no CDN, no external deps) -->
<script>${safeReactUMD}</script>
<script>${safeReactDomUMD}</script>

<!-- Component: ${componentName} -->
<script>
(function () {
  // Minimal CommonJS shim so the transpiled component can require('react')
  var module = { exports: {} };
  var exports = module.exports;

  function require(name) {
    if (name === 'react') return React;
    if (name === 'react-dom') return ReactDOM;
    if (name === 'react-dom/client') return ReactDOM;
    // Stub for icon libraries (lucide-react etc.) — returns proxy that
    // yields simple placeholder <span> elements instead of SVG icons
    console.warn('[compile-visualization] Unknown require:', name);
    return typeof Proxy !== 'undefined'
      ? new Proxy({}, { get: function (_, key) {
          if (key === '__esModule') return true;
          return function StubIcon(props) {
            return React.createElement('span', Object.assign(
              { style: { display: 'inline-block', width: '1em', height: '1em' } },
              props
            ));
          };
        }})
      : {};
  }

  // ── Transpiled component code ──
  ${safeComponentJS}
  // ── Mount ──
  var Comp = module.exports.${componentName} || module.exports.default;
  if (!Comp) {
    var keys = Object.keys(module.exports);
    for (var i = 0; i < keys.length; i++) {
      if (typeof module.exports[keys[i]] === 'function') { Comp = module.exports[keys[i]]; break; }
    }
  }

  if (Comp) {
    if (ReactDOM.createRoot) {
      ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Comp));
    } else {
      ReactDOM.render(React.createElement(Comp), document.getElementById('root'));
    }
  } else {
    document.getElementById('root').textContent = 'Error: component not found';
  }
})();
</script>

<!-- iframe auto-resize (notify parent of content height) -->
<script>
(function () {
  function notify() {
    window.parent.postMessage({ type: 'iframe-resize', height: document.documentElement.scrollHeight }, '*');
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(notify).observe(document.body);
  notify();
  setTimeout(notify, 150);
  setTimeout(notify, 600);
})();
</script>

</body>
</html>`

  // 5. Write output
  const dest = outFile && files.length === 1
    ? resolve(outFile)
    : resolve(join(outDir, `${name}.html`))

  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, html, 'utf-8')
  console.log(`  ✅ ${dest} (${(html.length / 1024).toFixed(1)} KB)\n`)
}
