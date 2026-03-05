import api from "./axios";

/**
 * Get all shares owned by logged in user
 * GET /shares/my
 */
export const getMyShares = () => api.get("/shares/my");