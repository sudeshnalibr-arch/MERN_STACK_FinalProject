
const path = require("path");
const swaggerUi = require("swagger-ui-express");

// Root-level documentation folder
const docsPath = path.resolve(__dirname, "../../../docs");

// Swagger YAML files
const swaggerFilePath = path.join(docsPath, "swagger.yaml");
const schemasFilePath = path.join(docsPath, "schemas.yaml");

const setupSwagger = (app) => {
  // Serve the main Swagger specification
  app.get("/api-docs/swagger.yaml", (req, res) => {
    res.type("text/yaml");
    res.sendFile(swaggerFilePath);
  });

  // Serve reusable schemas
  app.get("/api-docs/schemas.yaml", (req, res) => {
    res.type("text/yaml");
    res.sendFile(schemasFilePath);
  });

  // Swagger UI configuration
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(null, {
      swaggerOptions: {
        url: "/api-docs/swagger.yaml",
      },
      customSiteTitle: "TalentAI API Documentation",
    })
  );
};

module.exports = setupSwagger;
