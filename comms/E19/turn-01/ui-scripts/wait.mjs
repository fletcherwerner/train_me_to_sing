// Waits (up to 9.5 minutes) for the e2e run's final summary in its log, then prints the tail.
import { readFileSync } from 'node:fs';

const log = process.argv[2];
const end = Date.now() + 570_000;
const read = () => readFileSync(log, 'utf8');
while (Date.now() < end && !/\d+ passed \(\d/.test(read())) await new Promise((r) => setTimeout(r, 10_000));
console.log(read().slice(-2500));
