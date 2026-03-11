import { UserService } from "./user.service.js";
import { RegisterArgs, LoginArgs } from "./user.types.js";
import { GraphQLError } from "graphql";

export const userTypeDefs = `#graphql
  type User {
    id: ID!
    username: String!
    email: String!
    created_at: String
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  extend type Query {
    me: User
  }

  extend type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
  }
`;

export const userResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, context: any) => {
      try {
        if (!context.user) {
          throw new GraphQLError("Not authenticated", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }
        return await UserService.getProfile(context.user.userId);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.extensions?.code || "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },

  Mutation: {
    register: async (_: unknown, { username, email, password }: RegisterArgs) => {
      try {
        return await UserService.register(username, email, password);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "BAD_REQUEST" },
        });
      }
    },

    login: async (_: unknown, { email, password }: LoginArgs) => {
      try {
        return await UserService.login(email, password);
      } catch (error: any) {
        throw new GraphQLError(error.message, {
          extensions: { code: error.statusCode || "UNAUTHENTICATED" },
        });
      }
    },
  },
};
