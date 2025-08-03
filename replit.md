# Meeting Intelligence Platform

## Overview

This is a real-time meeting intelligence platform that provides live transcription, speaker tracking, sentiment analysis, and automated action item extraction. The application captures audio streams, transcribes conversations in real-time, analyzes meeting dynamics, and generates actionable insights including topic identification and participant engagement metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern React 18 application using functional components and hooks
- **Vite Build System**: Fast development server and optimized production builds
- **UI Components**: Radix UI primitives with shadcn/ui design system for consistent, accessible components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: WebSocket integration for live updates

### Backend Architecture
- **Express.js Server**: RESTful API with middleware for request logging and error handling
- **WebSocket Server**: Real-time bidirectional communication for live meeting updates
- **TypeScript**: End-to-end type safety across client and server
- **In-Memory Storage**: Development storage layer with interface for easy database migration
- **Audio Processing**: Browser-based MediaRecorder API for audio capture and streaming

### Data Storage Solutions
- **PostgreSQL with Drizzle ORM**: Schema-first database design with type-safe queries
- **Neon Database**: Serverless PostgreSQL for production deployment
- **Schema Design**: Normalized tables for meetings, transcript segments, speakers, topics, action items, and meeting statistics
- **Real-time Updates**: Optimistic updates with WebSocket synchronization

### Authentication and Authorization
- **Session-based Authentication**: Express sessions with PostgreSQL storage
- **No Complex Auth**: Simplified authentication suitable for meeting room scenarios
- **CORS Configuration**: Properly configured for cross-origin requests

### External Dependencies
- **Database**: Neon PostgreSQL for production, with Drizzle ORM for schema management
- **Audio Processing**: Browser native MediaRecorder API with WebRTC support
- **Chart Visualization**: Chart.js for meeting analytics and timeline visualization
- **Real-time Communication**: Native WebSocket implementation without external services
- **UI Framework**: Radix UI primitives for accessibility and Tailwind CSS for styling

The architecture supports real-time meeting intelligence with live transcription, participant tracking, sentiment analysis, and automated insights generation. The system is designed for scalability with proper separation of concerns between presentation, business logic, and data persistence layers.