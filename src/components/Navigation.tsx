"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Home, Sprout } from "lucide-react";
import { clsx } from "clsx";

const navItems = [
  { href: "/", label: "Scan", icon: Home },
  { href: "/garden", label: "My Garden", icon: Sprout },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Top bar */}
      <header className="fixed top-0 inset-x-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-2">
          <Leaf className="h-5 w-5 text-emerald-600" strokeWidth={2.5} />
          <span className="font-semibold text-gray-900 tracking-tight">PlantCare</span>
        </div>
      </header>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-md border-t border-gray-100 safe-bottom">
        <div className="max-w-lg mx-auto px-4">
          <ul className="flex">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <li key={href} className="flex-1">
                  <Link
                    href={href}
                    className={clsx(
                      "flex flex-col items-center gap-1 py-3 transition-colors",
                      active ? "text-emerald-600" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={active ? 2.5 : 2}
                    />
                    <span className="text-[11px] font-medium">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
