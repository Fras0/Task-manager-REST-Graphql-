import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";

// Config
import { config } from "./config/index.js";

// GraphQL - Modular
import { typeDefs, resolvers } from "./shared/graphql.js";
import { getAuth } from "./authUtils.js";

// Routes - Modular
import apiRoutes from "./shared/routes.js";

// Middlewares & Error Handling
import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler } from "./errors/errorHandler.js";
import { healthCheck } from "./shared/health.controller.js";

// Utils
import { logger } from "./utils/logger.js";

// Database
import { testConnection } from "./config/database.js";

// Initialize Express app
const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(requestLogger);

// Health check endpoint
app.get("/health", healthCheck);

// REST API Routes - Mounted at /api
app.use("/api", apiRoutes);

// GraphQL Server Setup
async function startGraphQLServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [
      ApolloServerPluginLandingPageLocalDefault({ embed: true }),
      // GraphQL operation logging plugin
      {
        async requestDidStart() {
          return {
            async didResolveOperation(requestContext: any) {
              const operationName = requestContext.operationName || "Anonymous";
              
              // Skip logging introspection queries (GraphQL Playground polling)
              if (operationName === "IntrospectionQuery") {
                return;
              }
              
              const operationType = requestContext.operation?.operation || "unknown";
              const user = requestContext.contextValue?.user;
              const userInfo = user ? `| User: ${user.email || user.id}` : "| Public";
              logger.info(
                `GraphQL ${operationType.toUpperCase()} ${operationName} ${userInfo}`,
              );
            },
            async willSendResponse(requestContext: any) {
              const operationName = requestContext.operationName || "operation";
              
              // Skip logging errors for introspection queries
              if (operationName === "IntrospectionQuery") {
                return;
              }
              
              if (requestContext.errors && requestContext.errors.length > 0) {
                logger.error(
                  `GraphQL Error in ${operationName}: ${requestContext.errors[0].message}`,
                );
              }
            },
          };
        },
      },
    ],
  });

  await server.start();
  logger.info("✅ GraphQL server started");

  // GraphQL endpoint at /graphql
  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req }: { req: express.Request }) => {
        const user = getAuth(req);
        return { user };
      },
    }),
  );

  // Error handling middleware (must be last)
  app.use(errorHandler);

  // Test database connection before starting server
  await testConnection();

  // Start Express server
  app.listen(config.port, () => {
    logger.info(`🚀 Server running on port ${config.port}`);
    logger.info(`📡 REST API available at http://localhost:${config.port}/api`);
    logger.info(
      `🔮 GraphQL available at http://localhost:${config.port}/graphql`,
    );
    logger.info(`💚 Health check at http://localhost:${config.port}/health`);
  });
}

// Start the application
startGraphQLServer().catch((error) => {
  logger.error("❌ Failed to start server:");
  logger.error(error.message || error);
  logger.error("\n💡 Tips:");
  logger.error("   - Make sure PostgreSQL is running: docker-compose up -d db");
  logger.error("   - Check DATABASE_URL in your .env file");
  logger.error("   - Verify database credentials are correct\n");
  process.exit(1);
});
