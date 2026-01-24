# CI/CD Setup Guide

## Overview

This project uses GitHub Actions for Continuous Integration. It is configured for educational purposes and does not include automated deployment.

## Workflow Structure

### Backend Workflow ([.github/workflows/ci-cd.yml](task_manager_ci_cd_backend/.github/workflows/ci-cd.yml))

### Frontend Workflow ([.github/workflows/ci-cd.yml](task_manager_ci_cd_frontend/.github/workflows/ci-cd.yml))

Both workflows follow the same pattern:

```
lint → test → build → docker
```

**Note:** The deploy job is disabled for this educational project.

## Jobs Breakdown

### 1. **Lint**

- Runs ESLint to check code quality
- Uses pnpm with caching for fast installs
- Fails if linting errors are found

### 2. **Test**

- Backend: Runs unit tests and e2e tests with PostgreSQL service
- Frontend: Runs component/unit tests
- Uses test database for isolation

### 3. **Build**

- Compiles TypeScript to JavaScript
- Uploads build artifacts for later stages
- Only runs if lint and test pass

### 4. **Docker**

- Builds production Docker image
- Pushes to GitHub Container Registry (ghcr.io)
- Only runs on `main` branch pushes
- Uses build cache for faster builds

## Required GitHub Secrets

Add these in your repository settings → Secrets and variables → Actions:

### Backend Repository

```
GITHUB_TOKEN      # Automatically provided
```

### Frontend Repository

```
VITE_API_URL      # Backend API URL (e.g., https://api.example.com)
GITHUB_TOKEN      # Automatically provided
```

## Setup Instructions

### 1. Enable GitHub Container Registry

Both repos will push Docker images to GHCR (free for public repos):

```
ghcr.io/john-ardosa/task_manager_ci_cd_backend:main
ghcr.io/john-ardosa/task_manager_ci_cd_frontend:main
```

No additional setup needed - uses `GITHUB_TOKEN`.

### 2. Frontend Configuration (Optional)

If deploying the frontend, add this secret in GitHub:

- `VITE_API_URL`: Your backend API URL (e.g., `https://api.example.com`)

## Deployment Configuration

### Deployment (Disabled for Education)

The deployment job is currently disabled in the CI/CD workflows. To enable it for production use, uncomment the `deploy:` job in the workflow files and configure the following:

**SSH Setup (Required for deployment):**

1. Generate SSH key pair:
   ```bash
   ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_actions
   ```

2. Add private key to GitHub Secrets:
   - Go to repository → Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `DEPLOY_KEY`
   - Value: Contents of `~/.ssh/github_actions`

3. Add deployment secrets:
   - `DEPLOY_HOST`: Your server IP or domain
   - `DEPLOY_USER`: SSH username

**Server Setup (Required for deployment):**

1. Install Docker:
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

2. Create deployment directories:
   ```bash
   mkdir -p /app/task-manager-backend
   mkdir -p /app/task-manager-frontend
   ```

3. Create docker-compose.yml on server (backend example):
   ```yaml
   # /app/task-manager-backend/docker-compose.yml
   version: "3.9"
   services:
     api:
       image: ghcr.io/john-ardosa/task_manager_ci_cd_backend:main
       restart: always
       ports:
         - "3000:3000"
       environment:
         - NODE_ENV=production
         - DATABASE_URL=${DATABASE_URL}
       depends_on:
         - db
     
     db:
       image: postgres:latest
       environment:
         POSTGRES_USER: postgres
         POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
         POSTGRES_DB: task_manager_db
       volumes:
         - db_data:/var/lib/postgresql/data
   
   volumes:
     db_data:
   ```

## Workflow Triggers

- **Push to `main` or `develop`**: Runs lint → test → build → docker
- **Pull Request**: Runs lint → test → build only
- **Manual trigger**: Can be added if needed

## Optimization Features

✅ **Caching**: pnpm store cached between runs
✅ **Parallel jobs**: Lint and test run simultaneously  
✅ **Docker layer caching**: Faster image builds
✅ **Artifacts**: Build outputs shared between jobs
✅ **Docker registry**: Pushes images to GHCR for main branch only

## Monitoring

**View logs:**

- GitHub Actions tab shows all workflow runs
- Click any run to see detailed logs
- Failed jobs show exact error messages

**Docker logs locally:**

```bash
docker compose logs -f
```

## Advanced Options

### Deploy to Multiple Environments

Add environment-specific workflows:

- `.github/workflows/deploy-staging.yml`
- `.github/workflows/deploy-production.yml`

### Add Code Coverage

Add to test job:

```yaml
- name: Upload coverage
  uses: codecov/codecov-action@v3
  with:
    files: ./coverage/lcov.info
```

### Slack Notifications

Add at end of workflow:

```yaml
- name: Notify Slack
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK }}
```

## Troubleshooting

**Build fails:**

- Check package.json scripts exist (lint, test, build)
- Verify all dependencies in pnpm-lock.yaml

**Docker push fails:**

- Ensure repository is public or GITHUB_TOKEN has packages:write permission
- Check GitHub Container Registry settings

**Tests fail:**

- Add `.env.test` files if needed
- Check database connection in test environment
