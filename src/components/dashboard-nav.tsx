'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Banknote, Calendar } from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';

const navItems = [
  { href: '/', label: 'Miembros', icon: Users },
  { href: '/finances', label: 'Finanzas', icon: Banknote },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => {
        const isActive = item.href === '/' 
          ? pathname === '/' || pathname.startsWith('/members') 
          : pathname.startsWith(item.href);
        
        return (
          <SidebarMenuItem key={item.label}>
            <SidebarMenuButton
              asChild
              isActive={isActive}
              tooltip={{ children: item.label, side: 'right' }}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
