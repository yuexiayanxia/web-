import { join } from 'path';
import { Bootstrap } from '@midwayjs/bootstrap';

process.env.NODE_PATH = join(__dirname, '..');
require('module').Module._initPaths();

Bootstrap.run();
