# Code Explanations & Changelog

This document provides detailed explanations of the code structure and any changes made during development.

## Project Overview
- **Frontend**: React (Vite)
- **Backend**: Bun (or Node.js if Bun is unavailable)
- **Database**: PostgreSQL (via Docker)
- **Libraries**: TanStack Query, TanStack Router

## Changelog

### Initial Setup
- **Directory Structure**: Created `gym-tracker` with `backend` and `frontend` folders.
- **Database**: PostgreSQL container `gym-db` running on port 5432.
- **Backend Dependencies**:
    - `elysia`: High-performance web framework for Bun.
    - `postgres`: Fast PostgreSQL client for Node.js and Bun.
- **Backend Files**:
    - `db.ts`: Database connection module using `postgres`.
    - `setup.ts`: Script to initialize database tables (`users`, `attendance_logs`, `workout_plans`, `workout_exercises`) and seed default data.
- **Frontend Setup**:
    - Initialized with Vite (React template).
