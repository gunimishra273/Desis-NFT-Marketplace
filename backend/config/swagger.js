const swaggerJsdoc = require('swagger-jsdoc');

// Retrieve the server URL from .env, or fallback to localhost for dev
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5005';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NFT Fractionalization API',
      version: '1.0.0',
      description: 'API documentation for the NFT Marketplace Simulation platform',
    },
    servers: [
      {
        url: SERVER_URL,
        description: process.env.NODE_ENV === 'production' ? 'Production Server' : 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
          description: 'JWT stored in an HTTP-only cookie',
        },
      },
    },
  },
  apis: ['./routes/*.js'], 
};

const specs = swaggerJsdoc(options);
module.exports = specs;