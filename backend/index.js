const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const specs = require('./config/swagger');
const authRoutes = require('./routes/authRoutes');
const nftRoutes = require('./routes/nftRoutes'); 
const auctionRoutes = require('./routes/auctionRoutes');
const buyoutRoutes = require('./routes/buyoutRoutes');
const ownershipRoutes = require("./routes/ownershipRoutes");
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5005;

// CORS: Required for HTTP-only cookies to work
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173', // Your React Router v7 port
  credentials: true // Allows the browser to send/receive cookies
}));
app.use(express.json());
app.use(cookieParser());

// Serve Swagger UI at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/nfts', nftRoutes);
app.use('/api/auctions', auctionRoutes);
app.use("/api/ownership", ownershipRoutes);

app.use('/api/buyout', buyoutRoutes);

app.get('/', (req, res) => {
  res.json({ message: "NFT Marketplace Backend is active" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});