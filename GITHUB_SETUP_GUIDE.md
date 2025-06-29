# GitHub Workflows Setup Guide - Ashton Gray Website

Your GitHub workflows have been configured for the Ashton-Gray/website2.0 repository. Follow these steps to complete the setup.

## 🎯 Repository Information
- **Repository**: https://github.com/Ashton-Gray/website2.0
- **Live Site**: https://ashtongray.com
- **GitHub Pages**: Enabled with custom domain

## 1. Required Secrets

In your new GitHub repository, go to **Settings > Secrets and variables > Actions** and add these repository secrets:

### Required Secrets:
- `SANITY_PROJECT_ID` - Your Sanity project ID
- `SANITY_DATASET` - Your Sanity dataset name (usually "production")
- `SANITY_TOKEN` - Your Sanity API token with read permissions

### How to get these values:

#### SANITY_PROJECT_ID:
- Go to your Sanity dashboard (sanity.io)
- Select your project
- Copy the Project ID from the project settings

#### SANITY_DATASET:
- Usually "production" unless you're using a different dataset
- Check your `sanity.config.js` file in the `cms/` folder to confirm

#### SANITY_TOKEN:
- In your Sanity dashboard, go to **API > Tokens**
- Create a new token with **Viewer** permissions
- Copy the token value

## 2. Enable GitHub Pages

1. Go to your repository **Settings > Pages**
2. Under "Source", select **Deploy from a branch**
3. Choose **gh-pages** branch
4. Choose **/ (root)** folder
5. Click **Save**

## 3. Repository URL (Already Updated! ✅)

The repository URL in package.json has been updated to match your Ashton-Gray account:
```json
"repository": {
  "type": "git", 
  "url": "https://github.com/Ashton-Gray/website2.0.git"
}
```

## 4. Test the Workflows

After setting up the secrets:

1. Go to **Actions** tab in your repository
2. You should see three workflows:
   - Manual Build and Deploy
   - Sanity Webhook - Direct Fast Deploy  
   - Fast Build and Deploy

3. Try running "Manual Build and Deploy" workflow:
   - Click on the workflow
   - Click "Run workflow"
   - Choose "full" or "fast" build
   - Click "Run workflow"

## 5. Set up Sanity Webhook (Optional)

If you want automatic deployments when you update content in Sanity:

1. Run the setup script: `npm run setup:webhook`
2. Follow the prompts to configure the webhook URL
3. This will automatically trigger builds when you publish content in Sanity

## 6. Custom Domain (Already Configured! ✅)

Your `CNAME` file is correctly configured for `ashtongray.com`. Since your site is already live at this domain:
1. ✅ Your domain DNS is pointing to GitHub Pages
2. ✅ GitHub Pages custom domain is set to `ashtongray.com`
3. ✅ HTTPS is likely already enforced

No action needed here - your domain setup is complete!

## Troubleshooting

### Workflows not appearing:
- Make sure the `.github/workflows/` folder and files are committed to your main branch
- Check that the YAML files have proper formatting

### Build failures:
- Check that all required secrets are set correctly
- Verify that your Sanity project is accessible with the provided token
- Check the Actions logs for specific error messages

### Site not updating:
- Verify GitHub Pages is enabled and set to use the `gh-pages` branch
- Check that the workflow completed successfully
- Allow 5-10 minutes for changes to propagate

## Workflow Overview

- **deploy.yml**: Manual deployment with full or fast build options
- **sanity-webhook.yml**: Automatic deployment triggered by Sanity content changes

*Note: fast-deploy.yml has been archived as a backup but is no longer active*

All workflows now automatically detect your repository name and owner, so they'll work with any GitHub account and repository name.
