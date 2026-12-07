// Puts the e2e counts into the review's summary and drops the placeholder line.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'comms/E19/turn-01/ui-review.md';
const text = readFileSync(file, 'utf8')
  .replace('- **End-to-end suite:** E2E_PLACEHOLDER\n', '')
  .replace(
    '## Screens reviewed',
    'Full end-to-end suite (`npm run test:e2e`): **212 passed, 1 skipped, 0 failed** (23.1 min). A first run was discarded: after 59 passes the test server on port 5174 stopped answering and the rest failed with "connection refused", probably because another run was sharing it.\n\n## Screens reviewed',
  );
writeFileSync(file, text);
