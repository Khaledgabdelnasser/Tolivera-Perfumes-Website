# 🐕 Husky Setup Guide

This document explains the Git hooks setup using Husky for maintaining code quality.

## What is Husky?

Husky is a tool that allows us to run scripts before committing code to Git. This ensures all code follows our quality standards before being added to the repository.

## Installed Tools

- **Husky**: Git hooks manager
- **lint-staged**: Run linters on staged files only
- **Commitlint**: Validate commit messages
- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting

## Hooks Configured

### Pre-commit Hook

Runs automatically before every commit:

1. **ESLint**: Fixes code issues automatically
2. **Prettier**: Formats code consistently

_Note: TypeScript type checking can be run manually with `npm run type-check`_

### Commit Message Hook

Validates commit messages to follow conventional format:

```
type(scope): description

Examples:
✅ feat: add user authentication
✅ fix: resolve login bug
✅ docs: update readme
❌ fixed some bugs
❌ Add new feature
```

## Quick Commands

```bash
# Install dependencies (includes Husky setup)
npm install

# Manual linting and formatting
npm run lint              # Check for issues
npm run lint:fix          # Fix issues automatically
npm run format            # Format all files
npm run type-check        # Check TypeScript types

# If hooks aren't working
npm run prepare           # Reinstall Husky
```

## Commit Types

| Type       | Description              | Example                               |
| ---------- | ------------------------ | ------------------------------------- |
| `feat`     | New feature              | `feat: add breadcrumb navigation`     |
| `fix`      | Bug fix                  | `fix: resolve country select loading` |
| `docs`     | Documentation            | `docs: update API documentation`      |
| `style`    | Code style changes       | `style: fix indentation`              |
| `refactor` | Code refactoring         | `refactor: improve validation logic`  |
| `perf`     | Performance improvements | `perf: optimize image loading`        |
| `test`     | Tests                    | `test: add validation tests`          |
| `chore`    | Maintenance              | `chore: update dependencies`          |

## File Structure

```
.husky/
├── _/              # Husky internals
├── pre-commit      # Runs lint-staged
└── commit-msg      # Runs commitlint

commitlint.config.js  # Commit message rules
```

## Troubleshooting

### Commit Rejected?

1. **Code issues**: Run `npm run lint:fix` and `npm run format`
2. **Type errors**: Run `npm run type-check` and fix issues
3. **Bad commit message**: Follow the format: `type: description`

### Hooks Not Running?

```bash
# Reinstall Husky
npm run prepare

# Check if hooks are executable (Mac/Linux)
chmod +x .husky/pre-commit
chmod +x .husky/commit-msg
```

### Skip Hooks (Emergency Only)

```bash
git commit -m "emergency fix" --no-verify
```

⚠️ **Warning**: Only use `--no-verify` in true emergencies!

## Benefits

- ✅ **Consistent Code Style**: All code is automatically formatted
- ✅ **Fewer Bugs**: Caught by linting before commit
- ✅ **Better History**: Clear, searchable commit messages
- ✅ **Team Efficiency**: No time wasted on code style discussions
- ✅ **CI/CD Ready**: Cleaner builds and deployments

---

_This setup ensures high code quality and makes collaboration smoother for all team members._
