#!/usr/bin/env node

/**
 * Sanity Webhook Setup Helper
 *
 * This script helps you set up automatic deployment when content is published in Sanity.
 * Run with: node setup-webhook.js
 */

import { createClient } from '@sanity/client';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logStep(step, message) {
  console.log(
    `${colors.cyan}${colors.bold}[${step}]${colors.reset} ${message}`
  );
}

async function main() {
  log('blue', '🚀 Sanity Webhook Setup Helper\n');

  // Read package.json to get repo info
  let packageJson;
  try {
    packageJson = JSON.parse(
      readFileSync(join(__dirname, 'package.json'), 'utf8')
    );
  } catch (error) {
    log('red', '❌ Could not read package.json');
    process.exit(1);
  }
  // Extract owner/repo from package.json repository URL
  let owner, repo;
  try {
    if (packageJson.repository && packageJson.repository.url) {
      const repoUrl = packageJson.repository.url;
      const match = repoUrl.match(/github\.com[\/:]([^\/]+)\/([^\/\.]+)/);
      if (match) {
        owner = match[1];
        repo = match[2];
      } else {
        throw new Error('Could not parse repository URL');
      }
    } else {
      throw new Error('No repository URL found in package.json');
    }
  } catch (error) {
    log('red', '❌ Could not determine GitHub repository from package.json');
    log('yellow', '💡 Please update the repository URL in package.json first');
    process.exit(1);
  }

  const webhookUrl = `https://api.github.com/repos/${owner}/${repo}/dispatches`;

  logStep('1', 'GitHub Repository Configuration');
  log('white', `   Repository: ${owner}/${repo}`);
  log('white', `   Webhook URL: ${webhookUrl}\n`);

  logStep('2', 'Sanity Project Configuration');
  log('white', '   Project ID: yc5n5fy1');
  log('white', '   Dataset: production\n');

  logStep('3', 'Required Setup Steps');

  log('yellow', '📋 GitHub Personal Access Token:');
  log('white', '   1. Go to: https://github.com/settings/tokens');
  log('white', '   2. Generate new token (classic)');
  log('white', '   3. Select scopes: repo, workflow');
  log('white', '   4. Copy the token\n');

  log('yellow', '🪝 Sanity Webhook Configuration:');
  log('white', '   1. Go to: https://manage.sanity.io/');
  log('white', '   2. Select project: Ashton Gray Content Management');
  log('white', '   3. Go to API tab → Add webhook');
  log('white', '   4. Use these settings:\n');

  log('green', '   📋 Copy these exact values:');
  console.log(`
   ${colors.bold}Name:${colors.reset} GitHub Auto Deploy
   ${colors.bold}URL:${colors.reset} ${webhookUrl}
   ${colors.bold}Dataset:${colors.reset} production
   ${colors.bold}HTTP method:${colors.reset} POST
   ${colors.bold}API version:${colors.reset} 2023-05-03
   ${colors.bold}Include drafts:${colors.reset} No
   ${colors.bold}Projection:${colors.reset} {_id, _type}

   ${colors.bold}Headers:${colors.reset}
   Authorization: Bearer YOUR_GITHUB_PERSONAL_ACCESS_TOKEN
   Accept: application/vnd.github.v3+json
   Content-Type: application/json
   User-Agent: Sanity-Webhook

   ${colors.bold}Body:${colors.reset}
   {
     "event_type": "sanity-webhook",
     "client_payload": {
       "document": "{_id}",
       "type": "{_type}",
       "dataset": "production"
     }
   }
  `);

  log('yellow', '🔐 GitHub Repository Secrets:');
  log(
    'white',
    `   Go to: https://github.com/${owner}/${repo}/settings/secrets/actions`
  );
  log('white', '   Add these secrets:');
  log('white', '   • SANITY_PROJECT_ID: yc5n5fy1');
  log('white', '   • SANITY_DATASET: production');
  log(
    'white',
    '   • SANITY_TOKEN: (create at https://manage.sanity.io/ → API → Tokens)\n'
  );

  logStep('4', 'Testing Your Setup');
  log('white', '   1. Edit any content in Sanity Studio');
  log('white', '   2. Click "Publish"');
  log('white', `   3. Check: https://github.com/${owner}/${repo}/actions`);
  log('white', '   4. You should see a new workflow run\n');

  log(
    'green',
    '✅ Setup complete! Your site will now auto-deploy when you publish content.'
  );
  log(
    'cyan',
    `🌐 Your site will be available at: https://${owner}.github.io/${repo}/`
  );
}

main().catch((error) => {
  log('red', '❌ Error running setup script:');
  console.error(error);
  process.exit(1);
});
