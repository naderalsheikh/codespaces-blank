# Contract Lifecycle Management (CLM) Application

## Overview

This is a comprehensive Contract Lifecycle Management (CLM) application built with modern web technologies. The system provides end-to-end contract management capabilities including creation, collaboration, approval workflows, e-signatures, and lifecycle tracking. It's designed to streamline the entire contract process from initial drafting to renewal management, similar to enterprise solutions like Juro, PandaDoc, or DocuSign CLM.

The application features a full-stack architecture with a React frontend, Express.js backend, and PostgreSQL database, providing a scalable foundation for enterprise contract management needs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API development
- **Language**: TypeScript for enhanced developer experience and type safety
- **API Design**: RESTful endpoints with consistent response patterns and error handling
- **File Handling**: Multer middleware for document uploads with validation and size limits
- **Session Management**: Express sessions with PostgreSQL storage for user authentication

### Database Design
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL for scalable cloud database hosting
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Data Models**: Comprehensive schema covering users, organizations, contracts, templates, workflows, and documents

### Authentication & Authorization
- **Authentication Provider**: Replit Auth integration for secure user management
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **User Management**: Organization-based multi-tenancy with role-based permissions
- **Security**: HTTP-only cookies and secure session handling

### File Management
- **Upload Handling**: Local filesystem storage with configurable upload directory
- **File Validation**: Type checking for PDF, DOC, DOCX, and TXT files
- **Size Limits**: 10MB maximum file size with proper error handling
- **Security**: File type validation and sanitized filename generation

### Development & Deployment
- **Development Server**: Vite dev server with HMR and Express API proxy
- **Build Process**: Separate client and server builds with ESBuild for backend bundling
- **Environment Configuration**: Environment-based configuration for development and production
- **Code Quality**: TypeScript strict mode with comprehensive type checking

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection for Neon database
- **drizzle-orm**: Type-safe ORM with PostgreSQL adapter
- **express**: Web application framework for Node.js
- **@tanstack/react-query**: Server state management and caching for React

### UI Component Libraries
- **@radix-ui/***: Comprehensive collection of accessible UI primitives including dialogs, dropdowns, forms, and navigation components
- **tailwindcss**: Utility-first CSS framework for responsive design
- **lucide-react**: Icon library providing consistent iconography

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking for JavaScript
- **esbuild**: Fast JavaScript bundler for server-side builds
- **tsx**: TypeScript execution engine for development

### Authentication & Session Management
- **express-session**: Session middleware for Express
- **connect-pg-simple**: PostgreSQL session store adapter
- **passport**: Authentication middleware (configured for OpenID Connect)

### File Processing
- **multer**: Multipart form data handling for file uploads
- **ws**: WebSocket library for real-time features

### Form Handling & Validation
- **react-hook-form**: Performant forms with easy validation
- **@hookform/resolvers**: Validation resolvers for form schemas
- **zod**: TypeScript-first schema validation (inferred from schema setup)

### Date & Time Utilities
- **date-fns**: Modern JavaScript date utility library for formatting and manipulation