import fs from 'node:fs';
import path from 'node:path';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const TARGET_DIR = path.join(process.cwd(), 'src/content/updates');

async function createUpdate() {
  const rl = readline.createInterface({ input, output });

  console.log('--- Create New Bike Update ---');

  // 1. Ensure directory exists
  if (!fs.existsSync(TARGET_DIR)) {
    fs.mkdirSync(TARGET_DIR, { recursive: true });
  }

  // 2. Scan existing files to build a list of unique bikeSlugs
  const files = fs.readdirSync(TARGET_DIR).filter(f => f.endsWith('.md'));
  const slugs = new Set();
  
  files.forEach(file => {
    const content = fs.readFileSync(path.join(TARGET_DIR, file), 'utf-8');
    // Regex to quickly grab the bikeSlug value from the frontmatter
    const match = content.match(/bikeSlug:\s*"?([^"\n]+)"?/);
    if (match && match[1]) {
      slugs.add(match[1]);
    }
  });

  const uniqueSlugs = Array.from(slugs);
  let selectedSlug = '';

  // 3. Present the list to the user
  if (uniqueSlugs.length > 0) {
    console.log('\nExisting Bikes:');
    uniqueSlugs.forEach((slug, index) => {
      console.log(`${index + 1}. ${slug}`);
    });
    console.log('0. Enter a new bike slug');
    
    const choice = await rl.question('\nSelect a bike (enter the number): ');
    const choiceNum = parseInt(choice, 10);
    
    if (choiceNum > 0 && choiceNum <= uniqueSlugs.length) {
      selectedSlug = uniqueSlugs[choiceNum - 1];
    }
  }

  // 4. If they chose 0, typed something invalid, or no bikes exist yet
  if (!selectedSlug) {
    selectedSlug = await rl.question('\nEnter new bikeSlug (e.g., dawes-streetwise): ');
    // Format to ensure it's a safe slug
    selectedSlug = selectedSlug.toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  // 5. Prompt for Title
  const title = await rl.question('\nEnter Update Title: ');
  rl.close();

  // 6. Calculate the next update number for this specific bike
  let maxNum = 0;
  files.forEach(file => {
    const content = fs.readFileSync(path.join(TARGET_DIR, file), 'utf-8');
    const matchSlug = content.match(/bikeSlug:\s*"?([^"\n]+)"?/);
    
    // If this file belongs to the bike we just selected
    if (matchSlug && matchSlug[1] === selectedSlug) {
       // Look for "-update[number].md" at the end of the filename
       const fileNumMatch = file.match(/-update(\d+)\.md$/);
       if (fileNumMatch) {
         const num = parseInt(fileNumMatch[1], 10);
         if (num > maxNum) maxNum = num;
       }
    }
  });

  const nextNum = maxNum + 1;
  
  // 7. Create Filename and Path (e.g., dawes-streetwise-update4.md)
  const fileName = `${selectedSlug}-update${nextNum}.md`;
  const filePath = path.join(TARGET_DIR, fileName);

  // 8. Generate Date
  const date = new Date().toISOString().split('T')[0];

  // 9. Create Content (auto-populating 'Not required' for desc)
  const content = `---
date: "${date}"
title: "${title}"
description: "Not required"
bikeSlug: "${selectedSlug}"
---

`;

  // 10. Write File
  fs.writeFileSync(filePath, content);
  console.log(`\n✅ Created new update post at: src/content/updates/${fileName}`);
}

createUpdate();