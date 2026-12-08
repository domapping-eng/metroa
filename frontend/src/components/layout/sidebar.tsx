'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Settings, User, LogOut } from 'lucide-react';
import { BRAND_NAME, BRAND_VERSION } from '@/lib/brand';
import { BrandMark } from '@/components/BrandMark';

interface SidebarProps {
  activeItem?: string;
  onNavigate?: (id: string) => void;
  userEmail?: string;
  onLogout?: () => void;
  /** e.g. close button when rendered in mobile drawer */
  headerAction?: ReactNode;
}

export function Sidebar({
  activeItem = 'projects',
  onNavigate,
  userEmail = '',
  onLogout,
  headerAction,
}: SidebarProps) {
  const navigationItems = [
    { id: 'projects', label: 'My Projects', icon: FolderOpen, href: '/dashboard' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/dashboard/settings' },
  ];

  return (
    <div className="w-full md:w-64 bg-neutral-950 flex flex-col h-full border-r border-white/[0.18] flex-shrink-0">
      <div className="p-4 sm:p-6 flex flex-col h-full">
        <motion.div
          className="flex items-start justify-between gap-2 mb-6 md:mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <BrandMark className="min-w-0" titleClassName="text-xl" />
          {headerAction}
        </motion.div>

        <motion.div
          className="flex items-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mr-3 border border-white/[0.20]">
            <User className="w-5 h-5 text-gray-300" />
          </div>
          <span className="text-gray-200 text-sm truncate" title={userEmail}>
            {userEmail || 'User'}
          </span>
        </motion.div>

        <nav className="space-y-2 flex-1">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => onNavigate?.(item.id)}
                className={`flex w-full items-center px-4 py-3 rounded-lg text-sm transition-colors duration-200 ${
                  isActive
                    ? 'nav-item-active'
                    : 'text-gray-500 hover:text-gray-200 hover:bg-white/[0.04]'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-4 h-4 mr-3" />
                {item.label}
              </motion.button>
            );
          })}
        </nav>

        <motion.div
          className="pt-4 border-t border-white/[0.16]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <button
            onClick={onLogout}
            className="flex w-full items-center px-4 py-3 rounded-lg text-sm text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Log out
          </button>
          <p className="text-gray-600 text-xs mt-4">{BRAND_NAME} {BRAND_VERSION}</p>
        </motion.div>
      </div>
    </div>
  );
}
