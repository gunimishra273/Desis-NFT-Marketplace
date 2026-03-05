import { useState } from "react";
import { Link, Outlet, useLocation, useOutletContext } from "react-router";
import { Menu, X, Wallet } from "lucide-react";

export default function AppLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const { user } = useOutletContext<any>();

  const menuItems = [
    { name: "Dashboard", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Mint", path: "/mint" },
    { name: "Portfolio", path: "/portfolio" },
  ];

  if (location.pathname === "/auth") return <Outlet context={{ user }} />;

  return (
    <div className="flex min-h-screen bg-black text-white">

      {/* Mobile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 rounded-lg bg-gray-900 p-2 lg:hidden border border-gray-700"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-gray-800 bg-gray-950 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-6">

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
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
            <div className="text-lg font-bold">₹ 12,340</div>
          </div>

        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 lg:ml-64">
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}