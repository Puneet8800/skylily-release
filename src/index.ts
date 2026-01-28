#!/usr/bin/env node
/**
 * skylily-release v1.0.0
 * Version bumper and release helper
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', green: '\x1b[32m', cyan: '\x1b[36m', magenta: '\x1b[35m', yellow: '\x1b[33m' };

function getVersion(): string {
  if (existsSync('package.json')) {
    return JSON.parse(readFileSync('package.json', 'utf8')).version || '0.0.0';
  }
  return '0.0.0';
}

function bumpVersion(current: string, type: 'major' | 'minor' | 'patch'): string {
  const [major, minor, patch] = current.split('.').map(Number);
  switch (type) {
    case 'major': return `${major + 1}.0.0`;
    case 'minor': return `${major}.${minor + 1}.0`;
    case 'patch': return `${major}.${minor}.${patch + 1}`;
  }
}

function setVersion(version: string): void {
  if (existsSync('package.json')) {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    pkg.version = version;
    writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
  }
}

function release(type: 'major' | 'minor' | 'patch', dryRun: boolean): void {
  const current = getVersion();
  const next = bumpVersion(current, type);
  
  console.log(`\n${c.bright}${c.magenta}🚀 sky-release${c.reset}\n`);
  console.log(`  Current: ${c.dim}${current}${c.reset}`);
  console.log(`  Next:    ${c.green}${next}${c.reset}`);
  console.log(`  Type:    ${type}\n`);
  
  if (dryRun) {
    console.log(`${c.yellow}[DRY RUN] Would:${c.reset}`);
    console.log(`  1. Update package.json to ${next}`);
    console.log(`  2. Commit: "chore: release v${next}"`);
    console.log(`  3. Tag: v${next}`);
    console.log(`  4. Push to origin\n`);
    return;
  }
  
  // Update version
  setVersion(next);
  console.log(`${c.green}✓${c.reset} Updated package.json`);
  
  // Commit
  execSync(`git add package.json`, { stdio: 'pipe' });
  execSync(`git commit -m "chore: release v${next}"`, { stdio: 'pipe' });
  console.log(`${c.green}✓${c.reset} Committed`);
  
  // Tag
  execSync(`git tag v${next}`, { stdio: 'pipe' });
  console.log(`${c.green}✓${c.reset} Tagged v${next}`);
  
  // Push
  execSync(`git push origin main --tags`, { stdio: 'pipe' });
  console.log(`${c.green}✓${c.reset} Pushed\n`);
  
  console.log(`${c.green}✓ Released v${next}${c.reset}\n`);
}

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-V')) { console.log('sky-release v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  console.log(`\n${c.magenta}🚀 sky-release${c.reset}\n\nUsage:\n  sky-release patch       Bump patch (0.0.X)\n  sky-release minor       Bump minor (0.X.0)\n  sky-release major       Bump major (X.0.0)\n  --dry-run              Preview only\n`);
  process.exit(0);
}

const type = args[0] as 'major' | 'minor' | 'patch';
if (!['major', 'minor', 'patch'].includes(type)) {
  console.log(`${c.yellow}Invalid type. Use: major, minor, patch${c.reset}`);
  process.exit(1);
}
release(type, args.includes('--dry-run'));
