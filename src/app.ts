import { join } from 'path';
import { Bootstrap } from '@midwayjs/bootstrap';

// Set up module resolution paths before bootstrapping
process.env.NODE_PATH = join(__dirname, '..');
require('module').Module._initPaths();

// Only run bootstrap when this file is the direct entry point (not when imported by tests)
const isDirectEntry = process.argv[1] && (
  process.argv[1].endsWith('app.ts') ||
  process.argv[1].endsWith('app.js')
);

if (isDirectEntry) {
  Bootstrap.run();
}
