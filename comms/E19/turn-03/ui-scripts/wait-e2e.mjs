// Waits (up to 9.5 minutes) for the end-to-end log to show its final summary.
import { readFileSync, statSync } from 'node:fs';

const LOG = 'comms/E19/turn-03/ui-scripts/e2e.log';
const end = Date.now() + 570_000;
const done = () => {
  const text = readFileSync(LOG, 'utf8');
  const finished = /\d+ passed \([\d.]+(m|s|h)\)/.test(text) && Date.now() - statSync(LOG).mtimeMs > 15_000;
  return finished ? text : null;
};
let text = done();
while (!text && Date.now() < end) {
  await new Promise((r) => setTimeout(r, 10_000));
  text = done();
}
console.log((text ?? readFileSync(LOG, 'utf8')).slice(-2500));
