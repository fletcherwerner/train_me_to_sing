// Adds the "Previous findings" section the validator requires.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'comms/E19/turn-01/ui-review.md';
const text = readFileSync(file, 'utf8').replace('## Not verified', '## Previous findings\n\nNone: this is turn 1.\n\n## Not verified');
writeFileSync(file, text);
