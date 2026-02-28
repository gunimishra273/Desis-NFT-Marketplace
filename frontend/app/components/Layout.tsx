import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { LayoutDashboard, ShoppingCart, PlusCircle, Briefcase, Menu, X, Wallet } from "lucide-react";

export default function AppLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Marketplace", path: "/marketplace", icon: <ShoppingCart size={20} /> },
    { name: "Mint", path: "/mint", icon: <PlusCircle size={20} /> },
    { name: "Portfolio", path: "/portfolio", icon: <Briefcase size={20} /> },
  ];

  if (location.pathname === "/auth") return <Outlet />;

  return (
    <div className="flex min-h-screen bg-dark-bg text-white">
      {/* Mobile Hamburger */}
      <button onClick={() => setIsOpen(!isOpen)} className="fixed top-4 left-4 z-50 rounded-lg bg-card-bg p-2 lg:hidden border border-border-gray">
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border-gray bg-card-bg transition-transform duration-300 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-full flex-col p-6">
          <div className="mb-10 text-xl font-bold tracking-tighter text-accent-blue italic">NFT_FRAC.IO</div>
          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => (
              <Link key={item.path} to={item.path} onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${location.pathname === item.path ? "bg-accent-blue text-white" : "text-text-dim hover:bg-white/5 hover:text-white"}`}>
                {item.icon} {item.name}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-black/40 p-4 border border-border-gray">
            <div className="flex items-center gap-2 text-xs text-text-dim mb-2"><Wallet size={14}/> Wallet Balance</div>
            <div className="text-lg font-bold">₹ 12,340</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
}