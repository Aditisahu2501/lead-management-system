"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";
import { DashboardIcon, PlusIcon, UsersIcon } from "./icons";

const links = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/leads", label: "Leads", Icon: UsersIcon },
];

export default function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const item = (href: string) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
      pathname.startsWith(href) ? "bg-brand-soft text-brand-dark" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <>
      <aside className="fixed inset-y-0 hidden w-64 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <p className="px-3 py-2 text-xl font-bold text-brand">Leadbook</p>
        <Link href="/leads/new" className="btn mt-4 gap-2"><PlusIcon /> Add lead</Link>
        <nav className="mt-6 flex flex-col gap-1">
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className={item(href)}><Icon /> {label}</Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3 border-t border-slate-200 pt-4">
          <p className="truncate px-1 text-sm text-slate-600" title={email}>{email}</p>
          <LogoutButton />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 md:hidden">
        <nav className="flex items-center gap-1">
          <span className="mr-2 font-bold text-brand">Leadbook</span>
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={item(href)}>{label}</Link>
          ))}
        </nav>
        <LogoutButton />
      </header>
    </>
  );
}