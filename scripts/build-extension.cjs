// Build script for the browser extension
// Usage: node scripts/build-extension.js

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const extDir = path.join(root, 'extension');
const distDir = path.join(root, 'dist', 'extension');

// Clean
if (fs.existsSync(distDir)) fs.rmSync(distDir, { recursive: true });
fs.mkdirSync(distDir, { recursive: true });

// Copy static files
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Copy manifest and icons
fs.copyFileSync(path.join(extDir, 'manifest.json'), path.join(distDir, 'manifest.json'));
copyDir(path.join(extDir, 'icons'), path.join(distDir, 'icons'));

// Copy CSS
fs.mkdirSync(path.join(distDir, 'content'), { recursive: true });
fs.copyFileSync(path.join(extDir, 'content', 'controller.css'), path.join(distDir, 'content', 'controller.css'));

// Copy popup HTML
fs.mkdirSync(path.join(distDir, 'popup'), { recursive: true });
fs.copyFileSync(path.join(extDir, 'popup', 'popup.html'), path.join(distDir, 'popup', 'popup.html'));

// Bundle with esbuild
const esbuild = path.join(root, 'node_modules', '.bin', 'esbuild');
const sharedTypes = path.join(extDir, 'shared', 'types.ts');

// Content scripts (plain TS, no React)
console.log('Building content scripts...');
execSync(`${esbuild} ${path.join(extDir, 'content', 'bridge.ts')} --bundle --format=iife --outfile=${path.join(distDir, 'content', 'bridge.js')} --target=es2020`, { stdio: 'inherit' });
execSync(`${esbuild} ${path.join(extDir, 'content', 'controller.ts')} --bundle --format=iife --outfile=${path.join(distDir, 'content', 'controller.js')} --target=es2020`, { stdio: 'inherit' });
execSync(`${esbuild} ${path.join(extDir, 'content', 'video-detector.ts')} --bundle --format=iife --outfile=${path.join(distDir, 'content', 'video-detector.js')} --target=es2020`, { stdio: 'inherit' });
execSync(`${esbuild} ${path.join(extDir, 'content', 'countdown-overlay.ts')} --bundle --format=iife --outfile=${path.join(distDir, 'content', 'countdown-overlay.js')} --target=es2020`, { stdio: 'inherit' });

// Service worker (plain TS, no React)
console.log('Building service worker...');
execSync(`${esbuild} ${path.join(extDir, 'background', 'service-worker.ts')} --bundle --format=iife --outfile=${path.join(distDir, 'background', 'service-worker.js')} --target=es2020 --platform=browser`, { stdio: 'inherit' });

// Popup (React TSX)
console.log('Building popup...');
execSync(`${esbuild} ${path.join(extDir, 'popup', 'popup.tsx')} --bundle --format=iife --outfile=${path.join(distDir, 'popup', 'popup.js')} --target=es2020 --jsx=automatic --define:process.env.NODE_ENV=\\"production\\"`, { stdio: 'inherit' });

console.log(`\nExtension built to ${distDir}`);
console.log('\nTo load the extension:');
console.log('  Chrome:  chrome://extensions  → Developer Mode ON → Load unpacked → select dist/extension/');
console.log('  Firefox: about:debugging      → This Firefox      → Load Temporary Add-on → select dist/extension/manifest.json');
console.log('  Brave:   brave://extensions    → Developer Mode ON → Load unpacked → select dist/extension/');
console.log('  Edge:    edge://extensions     → Developer Mode ON → Load unpacked → select dist/extension/');
