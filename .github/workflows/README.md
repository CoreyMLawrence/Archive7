# GitHub Actions Workflows

## Active Workflows

- **deploy.yml**: Manual deployment with full or fast build options
- **sanity-webhook.yml**: Automatic deployment triggered by Sanity content changes

## Archived Workflows

- **fast-deploy.yml.backup**: Legacy fast deployment workflow (archived as backup)
  - This workflow was replaced by the build type option in deploy.yml
  - Kept as backup in case it's needed for reference
  - Will not appear in GitHub Actions UI due to .backup extension

## Usage

### Manual Deployment
Use the "Manual Build and Deploy" workflow with these options:
- **Full Build**: Complete rebuild including Sanity Studio (`npm run build`)
- **Fast Build**: Optimized build with caching (`npm run build:fast`)

### Automatic Deployment
The Sanity webhook automatically triggers deployments when content changes in the CMS.
