const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { supabase } = require('./config/supabase');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: "NFT Marketplace Backend is active" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});