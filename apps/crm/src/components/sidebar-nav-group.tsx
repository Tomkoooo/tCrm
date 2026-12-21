'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronDownIcon } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@crm/ui';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@crm/ui';
import {
  isNavChildActive,
  isNavItemActive,
  resolveActiveNavHref,
} from '@/lib/navigation/active-nav';
import { cn } from '@crm/lib';

export type SidebarNavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  /** Pre-filtered sub-links shown under the item, e.g. `/x?f.kategoria=egyeb`. */
  children?: Array<{ href: string; label: string }>;
};

export function SidebarNavGroup({
  label,
  items,
  defaultOpen = true,
  onLinkClick,
  tourId,
}: {
  label: string;
  items: SidebarNavItem[];
  defaultOpen?: boolean;
  onLinkClick?: () => void;
  tourId?: string;
}) {
  const pathname = usePathname();
  const search = useSearchParams();
  const hrefs = items.map((item) => item.href);
  const isActiveGroup = resolveActiveNavHref(pathname, hrefs) !== null;

  if (items.length === 0) return null;

  return (
    <Collapsible defaultOpen={defaultOpen || isActiveGroup} className="group/collapsible">
      <SidebarGroup data-tour={tourId}>
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger className="hover:bg-sidebar-accent flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium">
            {label}
            <ChevronDownIcon
              className={cn(
                'h-4 w-4 shrink-0 transition-transform',
                'group-data-[state=open]/collapsible:rotate-180'
              )}
            />
          </CollapsibleTrigger>
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuSub>
                  {items.map((item) => {
                    const childActive = (item.children ?? []).some((c) =>
                      isNavChildActive(pathname, search, c.href)
                    );
                    // The parent stays lit only while no sub-link is the active one.
                    const active = isNavItemActive(pathname, item.href, hrefs) && !childActive;
                    return (
                      <SidebarMenuSubItem key={item.href}>
                        <SidebarMenuSubButton asChild isActive={active}>
                          <Link href={item.href} onClick={onLinkClick}>
                            {item.icon}
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuSubButton>
                        {item.children && item.children.length > 0 && (
                          <ul className="border-sidebar-border ml-4 mt-0.5 flex flex-col gap-0.5 border-l pl-2">
                            {item.children.map((c) => (
                              <li key={c.href}>
                                <SidebarMenuSubButton
                                  asChild
                                  size="sm"
                                  isActive={isNavChildActive(pathname, search, c.href)}
                                >
                                  <Link href={c.href} onClick={onLinkClick}>
                                    <span>{c.label}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </li>
                            ))}
                          </ul>
                        )}
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}
