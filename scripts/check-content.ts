import { globSync } from 'node:fs';
import { allIslands } from '../content/en/islands';
import { checkContent } from './content-checks';

const files = globSync('content/en/**/*.lesson.ts').map((file) => file.replaceAll('\\', '/'));
const problems = checkContent(allIslands, files);
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
else console.log(`check:content: ${files.length} lesson${files.length === 1 ? '' : 's'}, no problems`);
