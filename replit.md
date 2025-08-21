# AI Chess Application

## Overview

This is a comprehensive chess application built with a full-stack architecture, featuring AI opponents, chess puzzles, game analysis, and educational content. The application supports multiple game modes including human vs AI, human vs human, and AI vs AI matches, along with a complete puzzle system for chess improvement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern component patterns
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management, caching, and API interactions
- **Tailwind CSS** with **shadcn/ui** components for consistent design system
- **Chess.js** library for chess logic, move validation, and game state management

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints and middleware
- **RESTful API** design with structured routes for games, puzzles, and analysis
- **In-memory storage** with interfaces for easy database migration
- **Multer** for file upload handling (PGN and EPD chess files)
- **Session management** using connect-pg-simple (prepared for PostgreSQL)

### Database Schema Design
- **PostgreSQL** with Drizzle ORM for type-safe database operations
- **Users table** for authentication and user management
- **Games table** storing complete game information including PGN, FEN positions, and metadata
- **Puzzles table** with difficulty ratings, categories, and solution tracking
- **Game Analysis table** for storing engine evaluations and move analysis

### Chess Engine Integration
- AI depth configuration (3-12 levels) for different difficulty settings
- Position evaluation using standard chess evaluation metrics
- Move validation and chess rule enforcement through Chess.js
- FEN (Forsyth-Edwards Notation) for position serialization
- PGN (Portable Game Notation) for complete game recording

### State Management Pattern
- Custom hooks pattern for game logic (`useChessGame`)
- React Query for server state with optimistic updates
- Local component state for UI interactions and temporary data
- Global toast notifications for user feedback

## External Dependencies

### Chess-Specific Libraries
- **Chess.js** - Complete chess library for move generation, validation, and game logic
- **Chessboard.js** (CDN) - Interactive chessboard UI component with drag-and-drop functionality

### Database and ORM
- **Drizzle ORM** with **drizzle-kit** for database schema management and migrations
- **@neondatabase/serverless** - PostgreSQL adapter for serverless environments
- **Drizzle-zod** integration for runtime schema validation

### UI Framework and Styling
- **Radix UI** primitives for accessible, unstyled components
- **Tailwind CSS** for utility-first styling approach
- **Class Variance Authority** for component variant management
- **Lucide React** for consistent iconography

### Development and Build Tools
- **Vite** with React plugin and TypeScript support
- **ESBuild** for fast production builds
- **PostCSS** with Autoprefixer for CSS processing
- **@replit/vite-plugin-runtime-error-modal** for development error handling

### Utility Libraries
- **Date-fns** for date manipulation and formatting
- **Zod** for runtime type validation and schema definition
- **CLSX** and **Tailwind-merge** for conditional CSS class handling
- **Nanoid** for generating unique identifiers