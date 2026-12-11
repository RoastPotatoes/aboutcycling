import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

// 1. Define the target directory
const TARGET_DIR = path.join(process.cwd(), 'src/content/blog');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter Post Title: ', (title) => {
  rl.question('Enter Description: ', (desc) => {
    createPost(title, desc);
    rl.close();
  });
});

function createPost(title, desc) {
  // 2. Get Date
  const date = new Date().toISOString().split('T')[0];

  // 3. Ensure directory exists
  if (!fs.existsSync(TARGET_DIR)) {
    fs.mkdirSync(TARGET_DIR, { recursive: true });
  }
  
  // 4. Find next ID
  // Filter for folders starting with 3 digits
  const dirs = fs.readdirSync(TARGET_DIR).filter(f => /^\d{3}-/.test(f));
  let nextNum = '001';
  
  if (dirs.length > 0) {
    // Sort, take the last one, split by hyphen, parse int
    const lastDir = dirs.sort().pop();
    const lastNum = parseInt(lastDir.split('-')[0], 10);
    nextNum = String(lastNum + 1).padStart(3, '0');
  }

  // 5. Slugify Title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric chars
    .replace(/\s+/g, '-')         // replace spaces with dashes
    .replace(/^-+|-+$/g, '');     // remove leading/trailing dashes

  const folderName = `${nextNum}-${slug}`;
  const dirPath = path.join(TARGET_DIR, folderName);
  const filePath = path.join(dirPath, 'index.md');

  // 6. Create Directory
  fs.mkdirSync(dirPath, { recursive: true });

  // 7. Create File Content
  const content = `---
title: "${title}"
description: "${desc}"
date: "${date}"
draft: true
---

`;

  fs.writeFileSync(filePath, content);

  console.log(`✅ Created new post at: src/content/blog/${folderName}/index.md`);
}