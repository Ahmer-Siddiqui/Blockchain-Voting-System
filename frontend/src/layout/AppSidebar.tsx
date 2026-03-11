import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

// Assume these icons are imported from an icon library
import {
  ChevronDownIcon,
  GridIcon,
  UserIcon,
  BoxCubeIcon,
  GroupIcon,
  MapIcon,
  UserCircleIcon,
  BoxIcon,
  EnvelopeIcon,
  PencilIcon,
  ListIcon,
  LockIcon,
  ShootingStarIcon,
  TaskIcon
} from '../icons';
import { useSidebar } from '../context/SidebarContext';
import { useUser } from '@context/UserContext';

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  isLocked?: boolean;
  approved?: boolean;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const adminNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/admin/dashboard'
    // subItems: [{ name: 'Ecommerce', path: '/', pro: false }]
  },
  {
    icon: <BoxCubeIcon />,
    name: 'Elections',
    path: '/admin/elections'
  },
  {
    icon: <GroupIcon />,
    name: 'Users',
    path: '/admin/users'
  },
  {
    icon: <ShootingStarIcon />,
    name: 'Party',
    path: '/admin/party'
  },
  {
    icon: <UserIcon />,
    name: 'Candidates',
    path: '/admin/candidates'
  },
  {
    icon: <MapIcon />,
    name: 'Districts',
    path: '/admin/districts'
  },
  {
    icon: <BoxIcon />,
    name: 'Polling Stations',
    path: '/admin/polling-station'
  },
  {
    icon: <UserCircleIcon />,
    name: 'Polling Officers',
    path: '/admin/polling-officer'
  },
  {
    icon: <TaskIcon />,
    name: 'Polling Agents',
    path: '/admin/polling-agent',
    isLocked: true,
    approved: false
  },
  {
    icon: <ListIcon />,
    name: 'Voters',
    path: '/admin/voters'
  },
  {
    icon: <EnvelopeIcon />,
    name: 'Complaint Box',
    path: '/admin/complaint-box'
  }
];

const electionCommNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/e-commissioner/dashboard'
    // subItems: [{ name: 'Ecommerce', path: '/', pro: false }]
  },
  {
    icon: <BoxCubeIcon />,
    name: 'Elections',
    path: '/e-commissioner/elections'
  },
  {
    icon: <GroupIcon />,
    name: 'Users',
    path: '/e-commissioner/users'
  },
  {
    icon: <ShootingStarIcon />,
    name: 'Party',
    path: '/e-commissioner/party'
  },
  {
    icon: <UserIcon />,
    name: 'Candidates',
    path: '/e-commissioner/candidates'
  },
  {
    icon: <MapIcon />,
    name: 'Districts',
    path: '/e-commissioner/districts'
  },
  {
    icon: <BoxIcon />,
    name: 'Polling Stations',
    path: '/e-commissioner/polling-station'
  },
  {
    icon: <UserCircleIcon />,
    name: 'Polling Officers',
    path: '/e-commissioner/polling-officer'
  },
  {
    icon: <TaskIcon />,
    name: 'Polling Agents',
    path: '/e-commissioner/polling-agent',
    isLocked: true,
    approved: false
  },
  {
    icon: <ListIcon />,
    name: 'Voters',
    path: '/e-commissioner/voters'
  },
  {
    icon: <EnvelopeIcon />,
    name: 'Complaint Box',
    path: '/e-commissioner/complaint-box'
  }
];

const electionOfficerNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/e-officer/dashboard'
    // subItems: [{ name: 'Ecommerce', path: '/', pro: false }]
  },
  {
    icon: <ListIcon />,
    name: 'Voters',
    path: '/e-officer/voters'
  },
  {
    icon: <EnvelopeIcon />,
    name: 'Complaint Box',
    path: '/e-officer/complaint-box'
  }
];

const candidateNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/e-candidate/dashboard'
  },
  {
    icon: <PencilIcon />,
    name: 'Update Documents',
    path: '/e-candidate/profile-update',
    isLocked: true,
    approved: true
  },
  {
    icon: <GroupIcon />,
    name: 'Users',
    path: '/e-candidate/users',
    isLocked: true,
    approved: false
  },
  {
    icon: <TaskIcon />,
    name: 'Polling Agents',
    path: '/e-candidate/polling-agent',
    isLocked: true,
    approved: false
  },
  {
    icon: <EnvelopeIcon />,
    name: 'Complaint Box',
    path: '/e-candidate/complaint-box'
  }
];

const electionAgentNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: 'Dashboard',
    path: '/e-agent/dashboard'
  },
  {
    icon: <EnvelopeIcon />,
    name: 'Complaint Box',
    path: '/e-agent/complaint-box'
  }
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { user } = useUser();
  const userType = user?.userType;

  const navItemsMap: Record<string, NavItem[]> = {
    admin: adminNavItems,
    'e-commissioner': electionCommNavItems,
    'e-officer': electionOfficerNavItems,
    'e-candidate': candidateNavItems,
    'e-agent': electionAgentNavItems
  };

  const navItems = userType ? navItemsMap[userType] || [] : [];

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: 'main';
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback((path: string) => location.pathname === path, [location.pathname]);

  useEffect(() => {
    let submenuMatched = false;
    const items = navItems;
    items.forEach((nav, index) => {
      if (nav.subItems) {
        nav.subItems.forEach((subItem) => {
          if (isActive(subItem.path)) {
            setOpenSubmenu({
              type: 'main',
              index
            });
            submenuMatched = true;
          }
        });
      }
    });
    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: 'main') => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (prevOpenSubmenu && prevOpenSubmenu.type === menuType && prevOpenSubmenu.index === index) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: 'main') => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? 'menu-item-active'
                  : 'menu-item-inactive'
              } cursor-pointer ${
                !isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start'
              }`}
            >
              <span
                className={`menu-item-icon-size  ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? 'menu-item-icon-active'
                    : 'menu-item-icon-inactive'
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? 'rotate-180 text-brand-500'
                      : ''
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav?.isLocked && user?.approved == nav.approved ? '#' : nav.path}
                onClick={(e) => {
                  if (nav?.isLocked && user?.approved == nav.approved) e.preventDefault();
                }}
                className={`relative menu-item group
                ${
                  nav?.isLocked && user?.approved == nav.approved
                    ? 'opacity-50 cursor-not-allowed pointer-events-none'
                    : isActive(nav.path)
                      ? 'menu-item-active'
                      : 'menu-item-inactive'
                }
              `}
              >
                {/* Icon */}
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive'
                  }`}
                >
                  {nav.icon}
                </span>

                {/* Text */}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text flex items-center gap-2">
                    {nav.name}

                    {/* Lock Icon */}
                    {nav?.isLocked && user?.approved == nav.approved && (
                      <LockIcon className="w-4 h-4 text-red-500" />
                    )}
                  </span>
                )}

                {/* Lock Overlay */}
                {nav?.isLocked && user?.approved == nav.approved && (
                  <div className="absolute inset-0 bg-black/10 rounded-md"></div>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : '0px'
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? 'menu-dropdown-item-active'
                          : 'menu-dropdown-item-inactive'
                      }`}
                    >
                      {subItem.name}
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? 'menu-dropdown-badge-active'
                                : 'menu-dropdown-badge-inactive'
                            } menu-dropdown-badge`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? 'menu-dropdown-badge-active'
                                : 'menu-dropdown-badge-inactive'
                            } menu-dropdown-badge`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen ? 'w-[290px]' : isHovered ? 'w-[290px]' : 'w-[90px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'}`}
      >
        <Link to="/" className="block w-ffullull mx-auto">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="/images/logo/logo.png"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="hidden dark:block dark:bg-white"
                src="/images/logo/logo.png"
                alt="Logo"
                width={150}
                height={40}
              />
            </>
          ) : (
            <img src="/images/logo/logo.png" className="dark:bg-white" alt="Logo" width={100} height={100} />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>{renderMenuItems(navItems, 'main')}</div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
