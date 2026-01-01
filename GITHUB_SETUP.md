# GitHub Setup Instructions

Your project is now ready to be pushed to GitHub! Follow these steps:

## Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the repository details:
   - **Repository name**: `qa-plan-generator` (or your preferred name)
   - **Description**: "AI-powered test plan generator with Google Gemini integration"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 2: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these commands:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/qa-plan-generator.git

# Or if you prefer SSH:
# git remote add origin git@github.com:YOUR_USERNAME/qa-plan-generator.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 3: Verify Push

1. Go to your GitHub repository page
2. You should see all your files
3. Verify that `.env` files are NOT visible (they should be ignored)

## Important Notes

✅ **What's included:**
- All source code
- README.md with setup instructions
- Package.json files
- Configuration files
- Startup scripts

❌ **What's excluded (via .gitignore):**
- `.env` files (your API keys are safe!)
- `node_modules/` (dependencies)
- `dist/` and `build/` folders
- Uploaded files in `public/uploads/`
- Log files

## Quick Command Reference

```bash
# Check status
git status

# Add changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull latest changes
git pull
```

## Troubleshooting

### If you get authentication errors:
- Use GitHub Personal Access Token instead of password
- Or set up SSH keys for authentication

### If you need to update the remote URL:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/qa-plan-generator.git
```

### To check your remote:
```bash
git remote -v
```

