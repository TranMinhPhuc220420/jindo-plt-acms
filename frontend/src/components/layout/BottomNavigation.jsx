import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HomeOutlined,
  HomeFilled,
  FileTextOutlined,
  FileTextFilled,
  SettingOutlined,
  SettingFilled,
} from '@ant-design/icons';

/**
 * BottomNavigation Component
 * Mobile bottom navigation bar with animated icons
 */
export default function BottomNavigation() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      key: '/dashboard',
      label: 'Trang chủ',
      icon: HomeOutlined,
      activeIcon: HomeFilled,
    },
    {
      key: '/documents',
      label: 'Tài liệu',
      icon: FileTextOutlined,
      activeIcon: FileTextFilled,
    },
    {
      key: '/management',
      label: 'Quản lý',
      icon: SettingOutlined,
      activeIcon: SettingFilled,
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bottom-nav">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          maxWidth: 500,
          margin: '0 auto',
        }}
      >
        {navItems.map((item) => {
          const active = isActive(item.key);
          const Icon = active ? item.activeIcon : item.icon;

          return (
            <motion.button
              key={item.key}
              onClick={() => navigate(item.key)}
              whileTap={{ scale: 0.9 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                padding: '8px 16px',
                cursor: 'pointer',
                color: active ? '#1890ff' : '#666',
                transition: 'color 0.2s',
                minWidth: 64,
              }}
            >
              <motion.div
                animate={{
                  scale: active ? 1.1 : 1,
                  y: active ? -2 : 0,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <Icon style={{ fontSize: 22 }} />
              </motion.div>
              <span
                style={{
                  fontSize: 11,
                  marginTop: 4,
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.label}
              </span>
              
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="bottomNavIndicator"
                  style={{
                    position: 'absolute',
                    top: 0,
                    width: 32,
                    height: 3,
                    background: '#1890ff',
                    borderRadius: '0 0 3px 3px',
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
