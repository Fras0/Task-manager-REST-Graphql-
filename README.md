# Task Manager Project

A scalable full-stack task management application built with Node.js, Express, GraphQL, PostgreSQL, and Docker.

## 🚀 Features

- **Dual API Support**: Both REST and GraphQL APIs
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Task Management**: Full CRUD operations for tasks
- **User Management**: User registration, login, and profile management
- **Scalable Architecture**: Layered architecture with separation of concerns
- **Docker Support**: Containerized application for easy deployment
- **TypeScript**: Full type safety across the application
- **Error Handling**: Comprehensive error handling with custom error classes

## 📋 Architecture

The application follows a **modular monolith** architecture where each feature is organized into self-contained modules:

```
server/src/
├── modules/             # Feature modules (each is self-contained)
│   ├── users/          # User module
│   │   ├── user.model.ts
│   │   ├── user.service.ts
│   │   ├── user.controller.ts
│   │   ├── user.routes.ts
│   │   ├── user.graphql.ts
│   │   ├── user.types.ts
│   │   └── index.ts
│   │
│   └── tasks/          # Task module
│       ├── task.model.ts
│       ├── task.service.ts
│       ├── task.controller.ts
│       ├── task.routes.ts
│       ├── task.graphql.ts
│       ├── task.types.ts
│       └── index.ts
│
├── shared/             # Shared utilities & aggregation
│   ├── graphql.ts
│   ├── routes.ts
│   ├── types.ts
│   └── health.controller.ts
│
├── config/             # Configuration
├── middlewares/        # Express middlewares
├── errors/             # Error handling
└── utils/              # Utilities
```

### Module Structure

Each module is **independent** and contains:
- **Model**: Database queries and data access
- **Service**: Business logic (used by both REST & GraphQL)
- **Controller**: REST API handlers
- **Routes**: REST route definitions
- **GraphQL**: GraphQL schema & resolvers
- **Types**: TypeScript interfaces

**Benefits:**
- Clear boundaries between features
- Easy to add new modules
- Can extract to microservices later
- Consistent structure across all features

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, TypeScript
- **GraphQL**: Apollo Server
- **Database**: PostgreSQL
- **Authentication**: JWT, bcryptjs
- **Containerization**: Docker, Docker Compose
- **Development**: tsx (for hot reload)

## 📦 Prerequisites

- Node.js (v18+)
- Docker and Docker Compose
- PostgreSQL (if running without Docker)

## 🚀 Getting Started

### Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd task-manager-project
   ```

2. **Build and start the containers**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - REST API: `http://localhost:4000/api`
   - GraphQL Playground: `http://localhost:4000/graphql`
   - Health Check: `http://localhost:4000/health`
   - Database: `localhost:5432`

### Local Development (Without Docker)

1. **Install dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Set up environment variables**
   Create a `.env` file in the `server` directory:
   ```env
   DATABASE_URL=postgres://dev_user:dev_password@localhost:5432/task_manager
   JWT_SECRET=your_super_secret_key
   PORT=4000
   NODE_ENV=development
   ```

3. **Start PostgreSQL**
   Ensure PostgreSQL is running and the database is created.

4. **Run migrations**
   Execute the SQL schema from `init-db/01_schema.sql`

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 📡 API Documentation

### REST API Endpoints

#### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (Protected)

#### Tasks
- `GET /api/tasks` - Get all tasks for authenticated user (Protected)
- `GET /api/tasks/:id` - Get a specific task (Protected)
- `POST /api/tasks` - Create a new task (Protected)
- `PUT /api/tasks/:id` - Update a task (Protected)
- `DELETE /api/tasks/:id` - Delete a task (Protected)
- `GET /api/tasks/count` - Get task count (Protected)

#### Health
- `GET /health` - Health check endpoint

### GraphQL API

Access the GraphQL Playground at `http://localhost:4000/graphql`

#### Queries
```graphql
# Get current user
query {
  me {
    id
    username
    email
  }
}

# Get all tasks
query {
  getTasks {
    id
    title
    description
    status
    user_id
  }
}

# Get a specific task
query {
  getTask(id: "1") {
    id
    title
    description
    status
  }
}
```

#### Mutations
```graphql
# Register
mutation {
  register(
    username: "johndoe"
    email: "john@example.com"
    password: "password123"
  ) {
    token
    user {
      id
      username
      email
    }
  }
}

# Login
mutation {
  login(email: "john@example.com", password: "password123") {
    token
    user {
      id
      username
      email
    }
  }
}

# Create task
mutation {
  createTask(title: "New Task", description: "Task description") {
    id
    title
    description
    status
  }
}

# Update task
mutation {
  updateTask(
    id: "1"
    title: "Updated Title"
    status: "COMPLETED"
  ) {
    id
    title
    status
  }
}

# Delete task
mutation {
  deleteTask(id: "1") {
    message
  }
}
```

### Authentication

For protected routes, include the JWT token in the Authorization header:

```bash
Authorization: Bearer <your_jwt_token>
```

## 🧪 Example Requests

### Register a User (REST)
```bash
curl -X POST http://localhost:4000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create a Task (REST)
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Complete project",
    "description": "Finish the task manager project"
  }'
```

## 🗄️ Database Schema

The application uses PostgreSQL with the following main tables:

- **users**: User accounts with authentication
- **tasks**: Task items linked to users

See `init-db/01_schema.sql` for the complete schema.

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `PORT` | Server port | 4000 |
| `NODE_ENV` | Environment (development/production) | development |
| `CORS_ORIGIN` | CORS allowed origins | * |

## 📁 Project Structure

```
task-manager-project/
├── docker-compose.yaml       # Docker services configuration
├── README.md                  # This file
├── docs/                      # Additional documentation
│   ├── MODULAR_ARCHITECTURE.md  # Modular architecture guide
│   ├── ARCHITECTURE.md        # Architecture overview
│   ├── MIGRATION.md           # Migration guide
│   └── DEVELOPMENT.md         # Development guide
├── init-db/                   # Database initialization scripts
│   └── 01_schema.sql
└── server/                    # Backend application
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts           # Application entry point
        ├── authUtils.ts       # Authentication utilities
        │
        ├── modules/           # Feature modules (modular structure)
        │   ├── users/        # User module
        │   └── tasks/        # Task module
        │
        ├── shared/            # Shared utilities
        ├── config/            # Configuration
        ├── middlewares/       # Express middlewares
        ├── errors/            # Error handling
        └── utils/             # Helper functions
```

### Production Considerations

1. **Environment Variables**: Use secure secret management
2. **Database**: Use managed PostgreSQL service (AWS RDS, etc.)
3. **Logging**: Implement proper logging (Winston, Pino)
4. **Monitoring**: Add APM tools (New Relic, DataDog)
5. **CORS**: Configure proper CORS origins

## 🧰 Development Scripts

```bash
# Install dependencies
npm install

# Run development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Run production build
npm start

# Run with Docker
docker-compose up --build

# Stop Docker containers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild specific service
docker-compose up --build app
```

## 🙏 Acknowledgments

- Built with Apollo Server for GraphQL
- PostgreSQL for reliable data storage
- Express.js for REST API
- Docker for containerization

---

**Happy Coding! 🎉**
