import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
    // Public auth page
    route("auth", "routes/auth.tsx"),

    // Protected routes
    layout("layouts/AuthGuard.tsx", [

        // Sidebar Layout
        layout("components/Layout.tsx", [

            index("routes/dashboard.tsx"),
            route("marketplace", "routes/marketplace.tsx"),
            route("mint", "routes/mint.tsx"),
            route("portfolio", "routes/portfolio.tsx"),
            route("nft/:id", "routes/nftDetail.tsx"),
            route("my-auctions", "routes/myAuctions.tsx"),
<<<<<<< feature/buyout-frontend
            route("nft/:id/buyouts", "routes/buyouts.tsx"),
            route("buyout/:id", "routes/buyoutStatus.tsx"),
            route("dashboard/buyouts", "routes/dashboardBuyouts.tsx"),

=======
            route("profile", "routes/profile.tsx"),
>>>>>>> main
        ])
    ]),

] satisfies RouteConfig;