import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
    // Auth is standalone and public
    route("auth", "routes/auth.tsx"),

    // Protected Routes: All these share the AuthGuard logic
    layout("layouts/AuthGuard.tsx", [
        index("routes/dashboard.tsx"),
        route("marketplace", "routes/marketplace.tsx"),
        route("mint", "routes/mint.tsx"),
        route("portfolio", "routes/portfolio.tsx"),
        route("nft/:id", "routes/nftDetail.tsx"),
    ]),
] satisfies RouteConfig;