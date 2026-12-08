// Waits (up to about 9.5 min per call) for the full end-to-end run to finish, then prints its summary.
import { existsSync, readFileSync } from 'node:fs';

const LOG = 'comms/E19/turn-04/ui-scripts/e2e.log';
const read = () => (existsSync(LOG) ? readFileSync(LOG, 'utf8') : '');
const done = (s) => /^\s+\d+ passed \(.*\)|^\s+\d+ failed$[\s\S]*\d+ passed/m.test(s);
const end = Date.now() + 570_000;
while (Date.now() < end && !done(read())) await new Promise((r) => setTimeout(r, 10_000));
const s = read();
console.log(done(s) ? s.split('\n').slice(-30).join('\n') : `still running: ${s ? s.trim().split('\n').pop() : 'not started'}`);
