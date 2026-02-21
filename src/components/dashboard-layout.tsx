"use client";

import React from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent, SidebarFooter } from "@/components/ui/sidebar";
import { DashboardNav } from '@/components/dashboard-nav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from './ui/button';
import { LogOut } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  // In a real app, you'd fetch the user from a session
  const user = { name: 'Usuario Administrador', email: 'admin@centro.com' };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="h-10 w-10">
                <circle cx="50" cy="50" r="48" fill="hsl(var(--primary))"/>
                <g stroke="white" strokeWidth="2.5" fill="none">
                    <circle cx="50" cy="50" r="35"/>
                    <ellipse cx="50" cy="50" rx="18" ry="35" />
                    <ellipse cx="50" cy="50" rx="32" ry="35" />
                    <path d="M15 50 H 85"/>
                    <path d="M25 35 H 75"/>
                    <path d="M25 65 H 75"/>
                </g>
                <g transform="rotate(-10 50 50)">
                    <path d="M45 25 L55 25 L55 60 L45 60 Z" fill="hsl(var(--primary))" />
                    <path d="M35 40 L65 40 L65 50 L35 50 Z" fill="hsl(var(--primary))" />
                    <path d="M45 55 L55 55 L50 65 Z" fill="hsl(var(--primary))" />
                </g>
                <g>
                    <path d="M47,85 C 42,75 50,68 50,68 C 50,68 58,75 53,85 L50,82 Z" fill="hsl(var(--primary))"/>
                    <path d="M49,76.5 C 49,76.5 50,80.5 51,76.5 Z" fill="white"/>
                </g>
            </svg>
            <div className="flex flex-col">
              <span className="font-headline text-base font-semibold tracking-tight">Centro de Restauración</span>
              <span className="font-headline text-base -mt-1.5">Puerta del Cielo</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <DashboardNav />
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage src="https://picsum.photos/seed/admin/200/200" alt={user.name} data-ai-hint="person portrait"/>
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col text-sm min-w-0">
              <span className="font-semibold truncate">{user.name}</span>
              <span className="text-muted-foreground truncate">{user.email}</span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="ml-auto size-8">
                  <LogOut />
                  <span className="sr-only">Cerrar Sesión</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Cerrar Sesión</TooltipContent>
            </Tooltip>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/60 px-6 backdrop-blur-sm md:h-16">
            <SidebarTrigger className="md:hidden"/>
            <div className="flex-1">
                {/* Placeholder for breadcrumbs or global search */}
            </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
