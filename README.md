# TaskTracker

A desktop daily task tracker built with **Electron**, **React 19**, and **SQLite** (`better-sqlite3`). Organize your work into projects with start dates and deadlines, track tasks with countdown timers, and get warned when deadlines are approaching or overdue.

## Features

- **Project Management**: Create projects with a name, start date, and deadline. Switch between projects with tabbed navigation.
- **Task Management**: Add tasks to any project, mark them complete/incomplete, and delete individual tasks.
- **Bulk Clear**: Remove all completed tasks in a project with one click.
- **Filtering**: Switch between **All**, **To do**, and **Done** views with live task counts.
- **Progress Tracking**: Visual progress rings showing completed tasks and low-time task counts alongside the current date.
- **Deadline Tracking**: Real-time countdown timers for projects and individual tasks, with overdue and low-time warnings.
- **Project Time Info**: See total project duration, days remaining, and status (Completed / Overdue / days left).
- **Local Persistence**: Stores everything locally in a SQLite database (`todos.db` in the Electron `userData` directory) using WAL mode.

## Tech Stack

- **Desktop**: Electron 44, `electron-vite`, `electron-builder`
- **Frontend**: React 19, Vite 8
- **Database**: `better-sqlite3` (SQLite, WAL mode)
- **Utilities**: `@electron-toolkit/preload`, `@electron-toolkit/utils`
- **Code Quality**: ESLint 9, Prettier

## Project Structure

```text
├── resources/                  # App icons and static assets
├── src/
│   ├── main/
│   │   ├── database/
│   │   │   └── database.js     # SQLite setup, Projects & Todos table schema
│   │   ├── index.js            # Electron main process & window lifecycle
│   │   └── ipcHandler.js       # IPC handlers for project & todo CRUD
│   ├── preload/
│   │   └── index.js            # Context-isolated bridge (window.api)
│   └── renderer/
│       ├── index.html
│       └── src/
│           ├── components/     # Button, Checkbox, EmptyState, FilterTabs, Icons, ProgressRing, ProjectModal, ProjectTabs, TodoInput, TodoItem
│           ├── utils/
│           │   └── timeUtils.js # Date formatting, countdown, overdue/low-time logic
│           ├── App.jsx         # Main application UI
│           ├── main.jsx        # React entry point
│           └── style.css       # Application styles
├── electron-builder.yml        # Packaging configuration (Windows, macOS, Linux)
├── electron.vite.config.mjs    # Electron-Vite configuration
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- [pnpm](https://pnpm.io/)

### Install

```bash
pnpm install
```

> Note: `postinstall` automatically runs `install-electron && electron-builder install-app-deps` to rebuild native dependencies such as `better-sqlite3`.

### Development

```bash
pnpm dev
```

### Preview Production Build

```bash
pnpm start
```

### Lint & Format

```bash
pnpm lint
pnpm format
```

## Building

```bash
# Build source bundles only
pnpm build

# Unpacked directory build
pnpm build:unpack

# Windows (NSIS installer)
pnpm build:win

# macOS (DMG)
pnpm build:mac

# Linux (AppImage, snap, deb)
pnpm build:linux
```

## Database

The app uses a local SQLite database (`todos.db`) stored in Electron's `userData` directory with two tables:

- **Projects** — `id`, `name`, `startsFrom`, `deadline`, `createdAt`
- **Todos** — `id`, `content`, `isCompleted`, `start`, `end`, `createdAt`, `updatedAt`, `projectId` (foreign key to Projects)

WAL journal mode is enabled for better concurrent read/write performance.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Author

**Muhammad Tayyeb** — [atsoftx.com](https://atsoftx.com)
