# AshtonGray Website 2.0

Website Redesign for Ashton Gray - Modern real estate development website with Sanity CMS integration.

## Build Options

### 🔄 Full Production Build

```bash
npm run build
```

Complete build including Sanity content export, Eleventy site generation, and Sanity Studio build.

### ⚡ Fast Build (NEW - 60% Faster)

```bash
npm run build:fast
```

Optimized build for content updates. Intelligently skips admin rebuild when possible.

### 🏠 Local Development Build

```bash
npm run build:local
```

Simplified build for local development and testing.

## GitHub Actions

### Fast Deploy Workflow (NEW)

- **Manual trigger**: For quick content updates
- **60-70% faster** than full build
- **Smart caching**: Preserves admin build when unchanged
- **Safe fallback**: Auto-falls back to full build if needed

### Original Deploy Workflow

- **Auto trigger**: On push to main branch
- **Full rebuild**: For structural changes and production deployments

[📖 Detailed Fast Build Guide →](FAST_BUILD_GUIDE.md)

## Development

### Start Development Servers

```bash
npm run dev
```

Starts both CMS and build development servers with hot reloading.

### Individual Development

```bash
npm run dev:cms    # Sanity Studio only
npm run dev:build  # Eleventy site only
```

## Setup

```bash
npm run setup
```

## Testing

```bash
npm run test:deployment
```

## Project Structure

- `/cms` - Sanity Studio CMS
- `/build` - Eleventy static site generator
- `/automation` - Build automation scripts
- `/_site` - Generated website output

For detailed setup instructions, see [SIMPLIFIED_SETUP.md](SIMPLIFIED_SETUP.md)
