// Waits (up to 9.5 minutes) for the single-file re-run to print its summary. Pass the output file as an argument.
import { readFileSync } from 'node:fs';

const LOG = process.argv[2];
const end = Date.now() + 570_000;
const finished = () => /\d+ passed \([\d.]+(m|s|h)\)/.test(readFileSync(LOG, 'utf8'));
while (!finished() && Date.now() < end) await new Promise((r) => setTimeout(r, 10_000));
console.log(readFileSync(LOG, 'utf8').slice(-1500));
