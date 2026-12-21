'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboardIcon,
  UsersIcon,
  ShieldIcon,
  ImagesIcon,
  PaletteIcon,
  MailIcon,
  LogOutIcon,
  UserIcon,
  CircleHelpIcon,
  PackageIcon,
  FolderTreeIcon,
  TruckIcon,
  Building2Icon,
  LayoutGridIcon,
  WrenchIcon,
  ArrowRightLeftIcon,
  LockIcon,
  ClipboardListIcon,
  ClipboardCheckIcon,
  ListChecksIcon,
  CarIcon,
  CalendarIcon,
  CalendarRangeIcon,
  ClockIcon,
  UserRoundIcon,
  KeyRoundIcon,
  BellIcon,
  ListTodoIcon,
  TagsIcon,
} from 'lucide-react';
import {
  SUPPLIER_READ_PERMISSION_KEYS,
  WAREHOUSE_READ_PERMISSION_KEYS,
} from '@crm/inventory/permissions';
import {
  LOGISTICS_READ_PERMISSION_KEYS,
  LOGISTICS_VEHICLES_READ_PERMISSION_KEYS,
} from '@crm/logistics/permissions';
import {
  HR_NAV_PERMISSION_KEYS,
  HR_READ_PERMISSION_KEYS,
  HR_SCHEDULE_READ_PERMISSION_KEYS,
} from '@crm/hr/permissions';
import { MEDIA_READ_PERMISSION_KEYS } from '@crm/media/permissions';
import { SECRETS_READ_PERMISSION_KEYS } from '@crm/secrets/permissions';
import { getInitials, hasAnyPermission } from '@crm/lib';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
  Button,
  Avatar,
  AvatarFallback,
  Skeleton,
  cn,
} from '@crm/ui';
import { useAuth } from '@crm/auth/client';
import { useBranding } from '@/components/branding-provider';
import { SidebarNavGroup, type SidebarNavItem } from '@/components/sidebar-nav-group';
import type { FeladatJelzes } from '@/lib/teendo';

type SidebarUser = {
  id: string;
  email: string;
  name: string;
  permissions: string[];
  hasEmployeeProfile?: boolean;
};

export function MenuItem({
  href,
  icon,
  label,
  onClick,
  tourId,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  tourId?: string;
  /** A coloured count on the right (e.g. open tasks); hidden at 0. */
  badge?: { count: number; className: string; title?: string };
}) {
  return (
    <SidebarMenuItem data-tour={tourId}>
      <Link
        href={href}
        onClick={onClick}
        title={badge && badge.count > 0 ? badge.title : undefined}
        className={cn(
          'bg-muted flex flex-row items-center gap-2 rounded-md px-2 py-1.5 transition-all duration-300 hover:tracking-wider md:py-1'
        )}
      >
        {icon}
        <span className="flex-1">{label}</span>
        {badge && badge.count > 0 && (
          <span
            className={cn(
              'min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums leading-5',
              badge.className
            )}
          >
            {badge.count > 99 ? '99+' : badge.count}
          </span>
        )}
      </Link>
    </SidebarMenuItem>
  );
}

/**
 * Status tones: danger when something is overdue, note when a colleague's task waits for
 * acceptance, else info.
 */
function feladatSzin(j: FeladatJelzes): string {
  if (j.lejart > 0) return 'bg-danger text-danger-foreground';
  if (j.uj > 0) return 'bg-note text-note-foreground';
  return 'bg-info text-info-foreground';
}

export function AppSidebar({
  serverUser,
  feladatJelzes = { db: 0, lejart: 0, uj: 0 },
  jelzesOlvasatlan = 0,
}: {
  serverUser?: SidebarUser;
  /** Open items waiting on the user — the coloured count on "Feladatok". */
  feladatJelzes?: FeladatJelzes;
  jelzesOlvasatlan?: number;
}) {
  const { user: clientUser, isLoading } = useAuth();
  const user = serverUser ?? clientUser ?? null;
  const hasEmployeeProfile = Boolean(serverUser?.hasEmployeeProfile);
  const authLoading = isLoading && !user;
  const branding = useBranding();
  const { setOpenMobile } = useSidebar();

  const linkClick = useCallback(() => {
    setOpenMobile(false);
  }, [setOpenMobile]);

  const hasPermission = (key: string) => user?.permissions.includes(key) ?? false;
  const userPermissions = user?.permissions ?? [];
  const hasAny = (keys: readonly string[]) => hasAnyPermission(userPermissions, keys);

  const inventoryItems = useMemo((): SidebarNavItem[] => {
    const items: SidebarNavItem[] = [];
    if (hasPermission('inventory:read')) {
      items.push({
        href: '/inventory/dashboard',
        icon: <LayoutGridIcon className="h-4 w-4" />,
        label: 'Termékmenedzsment',
      });
      items.push({
        href: '/inventory',
        icon: <PackageIcon className="h-4 w-4" />,
        label: 'Termékek',
      });
      items.push({
        href: '/inventory/count',
        icon: <ListChecksIcon className="h-4 w-4" />,
        label: 'Leltár',
      });
      items.push({
        href: '/inventory/builds',
        icon: <WrenchIcon className="h-4 w-4" />,
        label: 'Összeszerelések',
      });
      items.push({
        href: '/inventory/categories',
        icon: <FolderTreeIcon className="h-4 w-4" />,
        label: 'Termékkategóriák',
      });
    }
    if (SUPPLIER_READ_PERMISSION_KEYS.some((key) => hasPermission(key))) {
      items.push({
        href: '/inventory/suppliers',
        icon: <TruckIcon className="h-4 w-4" />,
        label: 'Beszállítók',
      });
    }
    return items;
  }, [user?.permissions]);

  const logisticsItems = useMemo((): SidebarNavItem[] => {
    const items: SidebarNavItem[] = [];
    if (hasAny(LOGISTICS_READ_PERMISSION_KEYS)) {
      items.push(
        {
          href: '/logistics',
          icon: <TruckIcon className="h-4 w-4" />,
          label: 'Áttekintés',
        },
        {
          href: '/logistics/movements',
          icon: <ArrowRightLeftIcon className="h-4 w-4" />,
          label: 'Készletmozgások',
        },
        {
          href: '/logistics/reservations',
          icon: <LockIcon className="h-4 w-4" />,
          label: 'Foglalások',
        },
        {
          href: '/logistics/jobs',
          icon: <ClipboardListIcon className="h-4 w-4" />,
          label: 'Szállítások',
        }
      );
    }
    if (hasAny(LOGISTICS_VEHICLES_READ_PERMISSION_KEYS)) {
      items.push({
        href: '/logistics/vehicles',
        icon: <CarIcon className="h-4 w-4" />,
        label: 'Járműflotta',
      });
    }
    return items;
  }, [user?.permissions]);

  const hrItems = useMemo((): SidebarNavItem[] => {
    if (!hasAny(HR_NAV_PERMISSION_KEYS)) return [];
    const items: SidebarNavItem[] = [
      {
        href: '/hr',
        icon: <UsersIcon className="h-4 w-4" />,
        label: 'Áttekintés',
      },
    ];
    if (hasAny(HR_READ_PERMISSION_KEYS)) {
      items.push(
        {
          href: '/hr/people',
          icon: <UserRoundIcon className="h-4 w-4" />,
          label: 'Dolgozók',
        },
        {
          href: '/hr/calendar',
          icon: <CalendarIcon className="h-4 w-4" />,
          label: 'Naptár',
        },
        {
          href: '/hr/leave',
          icon: <ClipboardListIcon className="h-4 w-4" />,
          label: 'Szabadság',
        },
        {
          href: '/hr/leave-summary',
          icon: <ClipboardListIcon className="h-4 w-4" />,
          label: 'Szabadság összesítő',
        },
        {
          href: '/hr/hours',
          icon: <ClockIcon className="h-4 w-4" />,
          label: 'Órák',
        }
      );
    }
    if (hasAny(HR_SCHEDULE_READ_PERMISSION_KEYS)) {
      items.push({
        href: '/hr/schedules',
        icon: <CalendarRangeIcon className="h-4 w-4" />,
        label: 'Beosztások',
      });
    }
    if (hasPermission('hr:write')) {
      items.push({
        href: '/hr/companies',
        icon: <Building2Icon className="h-4 w-4" />,
        label: 'Cégek',
      });
    }
    return items;
  }, [user?.permissions]);

  const adminItems = useMemo((): SidebarNavItem[] => {
    if (!hasPermission('admin:access')) return [];
    const items: SidebarNavItem[] = [];
    if (hasPermission('users:read')) {
      items.push({
        href: '/admin/users',
        icon: <UsersIcon className="h-4 w-4" />,
        label: 'Felhasználók',
      });
    }
    if (hasPermission('roles:manage')) {
      items.push({
        href: '/admin/permissions',
        icon: <ShieldIcon className="h-4 w-4" />,
        label: 'Szerepkörök',
      });
    }
    if (hasPermission('mail:manage')) {
      items.push({
        href: '/admin/mail-templates',
        icon: <MailIcon className="h-4 w-4" />,
        label: 'E-mail sablonok',
      });
    }
    if (WAREHOUSE_READ_PERMISSION_KEYS.some((key) => hasPermission(key))) {
      items.push({
        href: '/admin/warehouses',
        icon: <Building2Icon className="h-4 w-4" />,
        label: 'Raktárak',
      });
    }
    if (MEDIA_READ_PERMISSION_KEYS.some((key) => hasPermission(key))) {
      items.push({
        href: '/admin/media',
        icon: <ImagesIcon className="h-4 w-4" />,
        label: 'Médiatár',
      });
    }
    items.push({
      href: '/admin/feladat-kategoriak',
      icon: <TagsIcon className="h-4 w-4" />,
      label: 'Feladat kategóriák',
    });
    items.push({
      href: '/admin/branding',
      icon: <PaletteIcon className="h-4 w-4" />,
      label: 'Arculat',
    });
    return items;
  }, [user?.permissions]);

  return (
    <Sidebar className="max-w-full">
      <SidebarHeader className="flex flex-row items-center gap-2 p-4">
        {branding.logoUrl ? (
          <img
            src={branding.logoUrl}
            alt={branding.appName}
            className="size-8 shrink-0 rounded-md object-contain"
          />
        ) : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium leading-none">{branding.appName}</span>
          <span className="text-muted-foreground truncate text-xs">{branding.companyName}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Általános</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <MenuItem
                href="/"
                icon={<LayoutDashboardIcon className="h-4 w-4" />}
                label="Vezérlőpult"
                onClick={linkClick}
                tourId="dashboard"
              />
              <MenuItem
                href="/feladatok"
                icon={<ListTodoIcon className="h-4 w-4" />}
                label="Feladatok"
                onClick={linkClick}
                tourId="feladatok"
                badge={{
                  count: feladatJelzes.db,
                  className: feladatSzin(feladatJelzes),
                  title: [
                    `${feladatJelzes.db} nyitott teendő`,
                    feladatJelzes.lejart ? `${feladatJelzes.lejart} lejárt` : '',
                    feladatJelzes.uj ? `${feladatJelzes.uj} új, elfogadásra vár` : '',
                  ]
                    .filter(Boolean)
                    .join(', '),
                }}
              />
              <MenuItem
                href="/jelzesek"
                icon={<BellIcon className="h-4 w-4" />}
                label="Értesítések"
                onClick={linkClick}
                tourId="jelzesek-menu"
                badge={{
                  count: jelzesOlvasatlan,
                  className: 'bg-danger text-danger-foreground',
                  title: `${jelzesOlvasatlan} olvasatlan jelzés`,
                }}
              />
              <MenuItem
                href="/help"
                icon={<CircleHelpIcon className="h-4 w-4" />}
                label="Súgó"
                onClick={linkClick}
                tourId="help"
              />
              {hasEmployeeProfile ? (
                <MenuItem
                  href="/hr/me"
                  icon={<ClipboardCheckIcon className="h-4 w-4" />}
                  label="Saját feladataim"
                  onClick={linkClick}
                  tourId="my-tasks"
                />
              ) : null}
              {hasAny(SECRETS_READ_PERMISSION_KEYS) ? (
                <MenuItem
                  href="/secrets"
                  icon={<KeyRoundIcon className="h-4 w-4" />}
                  label="Titoktár"
                  onClick={linkClick}
                  tourId="secrets"
                />
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarNavGroup
          label="Készletkezelés"
          items={inventoryItems}
          onLinkClick={linkClick}
          tourId="inventory"
        />

        <SidebarNavGroup
          label="Logisztika"
          items={logisticsItems}
          onLinkClick={linkClick}
          tourId="logistics"
        />

        <SidebarNavGroup label="HR" items={hrItems} onLinkClick={linkClick} tourId="hr" />

        <SidebarGroup>
          <SidebarGroupLabel>Beállítások</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <MenuItem
                href="/account"
                icon={<UserIcon className="h-4 w-4" />}
                label="Fiók"
                onClick={linkClick}
                tourId="account"
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {adminItems.length > 0 && (
          <SidebarNavGroup
            label="Adminisztráció"
            items={adminItems}
            onLinkClick={linkClick}
            tourId="admin"
          />
        )}
      </SidebarContent>
      <SidebarFooter>
        {authLoading ? (
          <div className="flex h-9 w-full flex-row items-center justify-between">
            <div className="flex h-full w-full flex-row items-center gap-2">
              <Skeleton className="aspect-square w-9 rounded-full" />
              <div className="flex w-full flex-col gap-2">
                <Skeleton className="h-2 w-32" />
                <Skeleton className="h-2 w-16" />
              </div>
            </div>
          </div>
        ) : user ? (
          <div className="flex flex-row items-center justify-between">
            <div className="flex flex-row items-center gap-2">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground lowercase">
                  {user.name ? getInitials(user.name, 2) : user.email.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-0.5 text-sm">
                <span className="truncate font-medium leading-none">{user.name || user.email}</span>
                <span className="text-muted-foreground truncate text-xs">{user.email}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                linkClick();
                signOut({ callbackUrl: '/login' });
              }}
            >
              <LogOutIcon className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button asChild>
            <Link href="/login" onClick={linkClick}>
              Bejelentkezés
            </Link>
          </Button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
