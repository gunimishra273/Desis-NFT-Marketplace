import api from "./axios";

export const getMyOwnerships = () => 
  api.get("/ownership/my");