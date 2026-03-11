import { userTypeDefs, userResolvers } from "../modules/users/index.js";
import { taskTypeDefs, taskResolvers } from "../modules/tasks/index.js";

// Base type definitions
const baseTypeDefs = `#graphql
  type Query {
    _empty: String
  }
  
  type Mutation {
    _empty: String
  }
`;

// Merge all type definitions
export const typeDefs = [baseTypeDefs, userTypeDefs, taskTypeDefs];

// Merge all resolvers manually
export const resolvers = {
  Task: taskResolvers.Task || {},
  Query: {
    ...(userResolvers.Query || {}),
    ...(taskResolvers.Query || {}),
  },
  Mutation: {
    ...(userResolvers.Mutation || {}),
    ...(taskResolvers.Mutation || {}),
  },
};
