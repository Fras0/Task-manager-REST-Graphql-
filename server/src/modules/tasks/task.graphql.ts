import { TaskService } from "./task.service.js";
import { CreateTaskArgs, UpdateTaskArgs, DeleteTaskArgs, Task } from "./task.types.js";
import { GraphQLError } from "graphql";

export const taskTypeDefs = `#graphql
  type Task {
    id: ID!
    title: String!
    description: String
    status: String!
    user_id: ID!
    created_at: String
  }

  type DeleteResponse {
    message: String!
  }

  extend type Query {
    getTasks: [Task]!
    getTask(id: ID!): Task!
  }

  extend type Mutation {
    createTask(title: String!, description: String): Task!
    updateTask(id: ID!, title: String, description: String, status: String): Task!
    deleteTask(id: ID!): DeleteResponse!
  }
`;

export const taskResolvers = {
  Task: {
    // Field-level resolver: hide description for tasks not owned by requesting user
    description: (parent: Task, _: any, context: any) => {
      if (parent.user_id !== context.user?.userId) {
        return "Hidden (Private)";
      }
      return parent.description;
    },
  },

  Query: {
    getTask: async (_: unknown, args: { id: string }, context: any) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await TaskService.getTaskById(parseInt(args.id), context.user.userId);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    getTasks: async (_: unknown, __: unknown, context: any) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await TaskService.getTasksByUser(context.user.userId);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },

  Mutation: {
    createTask: async (
      _: unknown,
      { title, description }: CreateTaskArgs,
      context: any
    ) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await TaskService.createTask(title, description || "", context.user.userId);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "BAD_REQUEST" },
        });
      }
    },

    updateTask: async (
      _: unknown,
      { id, title, description, status }: UpdateTaskArgs,
      context: any
    ) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await TaskService.updateTask(parseInt(id), context.user.userId, {
          title,
          description,
          status,
        });
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "BAD_REQUEST" },
        });
      }
    },

    deleteTask: async (_: unknown, { id }: DeleteTaskArgs, context: any) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await TaskService.deleteTask(parseInt(id), context.user.userId);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "BAD_REQUEST" },
        });
      }
    },
  },
};
