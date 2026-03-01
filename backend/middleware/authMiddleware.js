const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  // 1. Get token from the HTTP-Only cookie
  const token = req.cookies.token;

  // 2. Check if token exists
  if (!token) {
    return res.status(401).json({ 
      message: "Not authorized: session expired or missing. Please login." 
    });
  }

  try {
    // 3. Verify token using the secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach only the user_id to the request
    // This allows controllers to use req.user.id for Prisma queries
    req.user = { id: decoded.id };

    next();
  } catch (error) {
    // 5. Handle invalid or expired tokens
    return res.status(401).json({ 
      message: "Not authorized: invalid token. Access denied." 
    });
  }
};

module.exports = { protect };