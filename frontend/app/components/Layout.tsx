import { useState } from "react";
import { Link, Outlet, useLocation, useOutletContext } from "react-router";
import { Menu, X, Wallet } from "lucide-react";

export default function AppLayout() {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();
  const { user } = useOutletContext<any>();

  const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Mint", path: "/mint" },
    { name: "Portfolio", path: "/portfolio" },
  ];

  if (location.pathname === "/auth") return <Outlet context={{ user }} />;

  const walletBalance =
    user?.wallet_balance ??
    user?.wallet?.balance ??
    user?.wallet ??
    0;

  return (
    <div className="flex min-h-screen bg-black text-white">

      {/* LEFT RAIL */}
      <div className="fixed left-0 top-0 h-screen w-16 bg-black border-r border-gray-800 z-40 flex items-start justify-center pt-6">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg bg-gray-900 p-2 border border-gray-700"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-16 z-30 w-64 border-r border-gray-800 bg-gray-950 transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-full flex-col p-6 pt-20">

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const isActive =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${isActive
                      ? "bg-gray-800 text-white"
                      : "text-gray-400 hover:bg-gray-900 hover:text-white"
                    }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Wallet */}
          <div className="mt-auto rounded-lg bg-gray-900 p-4 border border-gray-800">
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
              <Wallet size={14} /> Wallet Balance
            </div>

            <div className="text-lg font-bold">
              ₹ {Math.floor(Number(walletBalance)).toLocaleString()}
            </div>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main
        className={`flex-1 transition-all duration-300 ml-16 ${isOpen ? "lg:ml-80" : "lg:ml-16"
          }`}
      >
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}