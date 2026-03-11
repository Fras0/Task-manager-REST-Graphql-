# Application Types (TypeScript)

To ensure consistency between REST and GraphQL, both must adhere to these internal interfaces.

## User Interface

- `id`: number (Primary Key)
- `username`: string
- `email`: string
- `password_hash`: string (Never expose in API responses)

## Task Interface

- `id`: number
- `title`: string
- `description`: string | null
- `status`: 'pending' | 'in_progress' | 'completed'
- `user_id`: number (Foreign Key)
