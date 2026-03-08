import fs from 'node:fs';
import path from 'node:path';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const TARGET_DIR = path.join(process.cwd(), 'src/content/events');

async function createEvent() {
  const rl = readline.createInterface({ input, output });

  console.log('--- Create New Event Post ---');
  
  // 1. Prompt ONLY for Title and Description
  const title = await rl.question('Enter Event Title: ');
  const desc = await rl.question('Enter Description: ');
  
  rl.close();

  // 2. Automatically grab today's date (YYYY-MM-DD)
  const date = new Date().toISOString().split('T')[0];

  // 3. Slugify Title for the Folder Name
  const folderSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
    .replace(/\s+/g, '-')         // Replace spaces with dashes
    .replace(/^-+|-+$/g, '');     // Trim dashes

  // 4. Define Paths
  const dirPath = path.join(TARGET_DIR, folderSlug);
  const filePath = path.join(dirPath, 'index.md');

  // 5. Create Directory
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  // 6. Create File Content 
  // (kilometers is set to 0 and strings are empty to satisfy standard Astro Zod schemas)
  const content = `---
title: "${title}"
description: "${desc}"
date: "${date}"
kilometers: 0
eventURL: ""
gpxFile: ""
draft: true
---

`;

  // 7. Write File
  fs.writeFileSync(filePath, content);

  console.log(`\n✅ Created new event post at: src/content/events/${folderSlug}/index.md`);
}

createEvent();