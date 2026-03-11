# Architecture Overview

This document provides a detailed overview of the application architecture.

## Architecture Pattern

The application follows a **Layered Architecture** (also known as N-Tier Architecture), which organizes code into horizontal layers, each with a specific role and responsibility.

## Visual Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│                   (REST/GraphQL Clients)                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  ┌──────────────────────┐      ┌─────────────────────────┐  │
│  │   REST Controllers   │      │  GraphQL Resolvers      │  │
│  │   - AuthController   │      │  - Auth Resolvers       │  │
│  │   - TaskController   │      │  - Task Resolvers       │  │
│  └──────────────────────┘      └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   Business Logic Layer                       │
│               (Services - Single Source of Truth)            │
│  ┌──────────────────────┐      ┌─────────────────────────┐  │
│  │   AuthService        │      │   TaskService           │  │
│  │   - register()       │      │   - createTask()        │  │
│  │   - login()          │      │   - updateTask()        │  │
│  │   - getProfile()     │      │   - deleteTask()        │  │
│  └──────────────────────┘      └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Access Layer                         │
│                   (Models - Database Operations)             │
│  ┌──────────────────────┐      ┌─────────────────────────┐  │
│  │   UserModel          │      │   TaskModel             │  │
│  │   - findById()       │      │   - findById()          │  │
│  │   - findByEmail()    │      │   - findByUserId()      │  │
│  │   - create()         │      │   - create()            │  │
│  └──────────────────────┘      └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Database Layer                          │
│                      PostgreSQL Database                     │
│               (Tables: users, tasks, etc.)                   │
└─────────────────────────────────────────────────────────────┘
```

## Cross-Cutting Concerns

These components span across multiple layers:

```
┌─────────────────────────────────────────────────────────────┐
│                   Cross-Cutting Concerns                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Middlewares │  │ Error Handler│  │  Logger          │   │
│  │  - auth.ts   │  │ - AppError   │  │  - logger.ts     │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. Presentation Layer
**Location**: `controllers/`, `graphql/resolvers.ts`

**Responsibilities:**
- Handle HTTP requests and responses
- Parse and validate input
- Format output
- Delegate to services
- Handle framework-specific logic

**Rules:**
- ✅ Should call services
- ✅ Should handle HTTP/GraphQL specifics
- ❌ Should NOT contain business logic
- ❌ Should NOT directly access database

**Example:**
```typescript
// controllers/TaskController.ts
static async createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, description } = req.body;
    const userId = req.user.userId;
    
    // Delegate to service layer
    const task = await TaskService.createTask(title, description, userId);
    
    // Format response
    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error); // Pass to error handler
  }
}
```

### 2. Business Logic Layer
**Location**: `services/`

**Responsibilities:**
- Implement business rules
- Orchestrate data operations
- Validate business constraints
- Handle transactions
- Coordinate between models

**Rules:**
- ✅ Should contain business logic
- ✅ Should call models for data
- ✅ Should be reusable (REST & GraphQL)
- ❌ Should NOT know about HTTP/GraphQL
- ❌ Should NOT have direct DB queries

**Example:**
```typescript
// services/TaskService.ts
static async createTask(title: string, description: string, userId: number) {
  // Business rule: Title is required
  if (!title || title.trim().length === 0) {
    throw new ValidationError("Task title is required");
  }
  
  // Delegate to data layer
  const task = await TaskModel.create(title, description, userId);
  return task;
}
```

### 3. Data Access Layer
**Location**: `models/`

**Responsibilities:**
- Execute database queries
- Map database results to objects
- Handle database-specific logic
- Provide data access methods

**Rules:**
- ✅ Should contain SQL queries
- ✅ Should return plain objects
- ✅ Should be focused on data operations
- ❌ Should NOT contain business logic
- ❌ Should NOT throw business errors

**Example:**
```typescript
// models/TaskModel.ts
static async create(title: string, description: string, userId: number) {
  const sql = `
    INSERT INTO tasks (title, description, status, user_id)
    VALUES ($1, $2, 'PENDING', $3)
    RETURNING *
  `;
  const result = await query(sql, [title, description, userId]);
  return result.rows[0];
}
```

## Request Flow Example

Let's trace a request to create a task:

```
1. Client sends POST to /api/tasks
   ↓
2. Express matches route in routes/taskRoutes.ts
   ↓
3. Authentication middleware checks JWT
   ↓
4. TaskController.createTask handles request
   ↓
5. TaskService.createTask applies business rules
   ↓
6. TaskModel.create executes database query
   ↓
7. Result flows back up the stack
   ↓
8. Controller formats response
   ↓
9. Client receives JSON response
```

## Error Handling Flow

```
1. Error occurs in any layer
   ↓
2. throw new CustomError()
   ↓
3. Error propagates up the stack
   ↓
4. Express error handler catches it
   ↓
5. errorHandler.ts processes error
   ↓
6. Formatted error sent to client
```

## Advantages of This Architecture

### 1. Separation of Concerns
Each layer has a clear, single responsibility.

### 2. Testability
Layers can be tested independently:
- **Services**: Can be tested without HTTP context
- **Models**: Can be tested with mock database
- **Controllers**: Can be tested with mock services

### 3. Reusability
Services are used by both REST and GraphQL:
```typescript
// Same service, different interfaces
// REST
app.post("/api/tasks", TaskController.createTask);

// GraphQL
createTask: (_, args, ctx) => TaskService.createTask(...)
```

### 4. Maintainability
- Easy to locate code
- Changes in one layer don't affect others
- Clear dependencies

### 5. Scalability
- Can extract services to microservices
- Can add caching at model layer
- Can add rate limiting at controller layer

## Design Patterns Used

### 1. Layered Architecture
Horizontal separation of concerns.

### 2. Service Pattern
Business logic encapsulation in services.

### 3. Repository Pattern
Data access encapsulation in models.

### 4. Dependency Inversion
High-level modules don't depend on low-level modules:
```
Controllers → Services → Models → Database
(Each depends on abstraction, not implementation)
```

### 5. Error Handling Pattern
Centralized error handling with custom error classes.

## Configuration Management

```
config/
├── database.ts    # Database connection
└── index.ts       # App configuration

Environment Variables → Config Module → Application
```

## Authentication Flow

```
1. User sends credentials
   ↓
2. AuthController receives request
   ↓
3. AuthService validates credentials
   ↓
4. UserModel queries database
   ↓
5. Password verified with bcrypt
   ↓
6. JWT token generated
   ↓
7. Token returned to client
   ↓
8. Client includes token in subsequent requests
   ↓
9. Auth middleware verifies token
   ↓
10. User context attached to request
```

## GraphQL Integration

GraphQL resolvers act as a presentation layer, similar to REST controllers:

```
GraphQL Resolver → Service → Model → Database
REST Controller → Service → Model → Database
```

Both use the same services, ensuring consistent business logic.

## Future Scalability Considerations

### 1. Caching Layer
Add Redis between services and models:
```
Service → Cache → Model → Database
```

### 2. Message Queue
Add async processing:
```
Service → Queue (RabbitMQ/SQS) → Worker
```

### 3. Microservices
Extract services into separate applications:
```
API Gateway → Auth Service
            → Task Service
            → User Service
```

### 4. CQRS (Command Query Responsibility Segregation)
Separate read and write operations:
```
Commands → CommandService → WriteModel → Database
Queries → QueryService → ReadModel → Database
```

## Conclusion

This architecture provides:
- ✅ Clear separation of concerns
- ✅ High maintainability
- ✅ Excellent testability
- ✅ Great scalability
- ✅ Team collaboration
- ✅ Code reusability

The layered approach ensures the application can grow from a simple task manager to a complex enterprise system without major refactoring.
