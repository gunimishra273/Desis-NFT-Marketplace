import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/dashboard.tsx"), // Dashboard is now the home page
    route("auth", "routes/auth.tsx"),
    route("marketplace", "routes/marketplace.tsx"),
    route("mint", "routes/mint.tsx"),
    route("portfolio", "routes/portfolio.tsx"),
] satisfies RouteConfig;