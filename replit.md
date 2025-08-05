# EduManage - School Management System

## Overview

EduManage is a comprehensive school management system built with modern web technologies. It provides role-based dashboards for principals, teachers, and parents to manage students, grades, subjects, and academic terms. The system features authentication through Replit's OIDC integration, real-time data management, and a responsive design using shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with role-based access control
- **Middleware**: Custom logging, JSON parsing, and error handling
- **Development**: Hot reloading with Vite integration in development mode

### Data Storage Solutions
- **Database**: MySQL with local connection pooling (converted from PostgreSQL for Android KSWEB deployment)
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Session Storage**: MySQL-backed session store using connect-pg-simple
- **Schema**: Comprehensive relational design with users, students, terms, subjects, and grades
- **Mobile Deployment**: Configured for KSWEB Android server environment with offline capability

### Authentication and Authorization
- **Provider**: Replit OIDC (OpenID Connect) integration
- **Strategy**: Passport.js with custom OIDC strategy
- **Session Management**: Express sessions with PostgreSQL storage
- **Authorization**: Role-based access control (principal, teacher, parent)
- **Security**: HTTP-only cookies, secure flags, and CSRF protection

### External Dependencies
- **Database Hosting**: Neon PostgreSQL serverless platform
- **Authentication**: Replit OIDC service for user authentication
- **UI Components**: Radix UI primitives for accessible components
- **Development Tools**: Replit-specific plugins for development environment integration
- **WebSocket Support**: Native WebSocket for Neon database connections

The architecture follows a monorepo structure with shared schema types between client and server, ensuring type safety across the full stack. The system is designed for deployment on Replit with environment-specific configurations and development tooling integration.