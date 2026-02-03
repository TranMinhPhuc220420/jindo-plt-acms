import { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography, Button, Badge } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
  FileTextOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import { useAuth } from '../../contexts/AuthContext';
import useResponsive from '../../hooks/useResponsive';
import BottomNavigation from './BottomNavigation';
import ProfileDrawer from './ProfileDrawer';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

/**
 * ResponsiveLayout Component
 * Provides responsive navigation:
 * - Desktop: Sidebar navigation
 * - Mobile: Bottom navigation bar with hamburger menu
 */
export default function ResponsiveLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile, isDesktop } = useResponsive();
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileDrawerVisible, setProfileDrawerVisible] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const menuItems = [
    {
      key: '/dashboard',
      icon: <HomeOutlined />,
      label: 'Trang chủ',
    },
    {
      key: '/documents',
      icon: <FileTextOutlined />,
      label: 'Tài liệu',
    },
    {
      key: '/management',
      icon: <SettingOutlined />,
      label: 'Quản lý danh mục',
    },
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Hồ sơ cá nhân',
      onClick: () => setProfileDrawerVisible(true),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      danger: true,
      onClick: handleLogout,
    },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  // Desktop Layout with Sidebar
  if (isDesktop) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          trigger={null}
          collapsible
          collapsed={sidebarCollapsed}
          theme="light"
          style={{
            overflow: 'auto',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            boxShadow: '2px 0 8px rgba(0, 0, 0, 0.06)',
          }}
        >
          {/* Logo */}
          <div
            style={{
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            <Text
              strong
              style={{
                fontSize: sidebarCollapsed ? 16 : 20,
                color: '#1890ff',
                transition: 'all 0.2s',
              }}
            >
              {sidebarCollapsed ? 'PLT' : 'PLT-ACMS'}
            </Text>
          </div>

          {/* Navigation Menu */}
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ borderRight: 0, marginTop: 8 }}
          />
        </Sider>

        <Layout style={{ marginLeft: sidebarCollapsed ? 80 : 200, transition: 'all 0.2s' }}>
          {/* Desktop Header */}
          <Header
            style={{
              padding: '0 24px',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              position: 'sticky',
              top: 0,
              zIndex: 100,
            }}
          >
            <Button
              type="text"
              icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              style={{ fontSize: 16, width: 40, height: 40 }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Badge count={0} size="small">
                <Button type="text" icon={<BellOutlined />} style={{ fontSize: 18 }} />
              </Badge>
              
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <Avatar icon={<UserOutlined />} />
                  <Text>{user?.name || 'User'}</Text>
                </div>
              </Dropdown>
            </div>
          </Header>

          {/* Main Content with Animation */}
          <Content style={{ margin: 24, minHeight: 280 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </Content>
        </Layout>

        <ProfileDrawer
          visible={profileDrawerVisible}
          onClose={() => setProfileDrawerVisible(false)}
        />
      </Layout>
    );
  }

  // Mobile Layout with Bottom Navigation
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Mobile Header */}
      <Header
        style={{
          padding: '0 16px',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          height: 56,
        }}
      >
        <Text strong style={{ fontSize: 18, color: '#1890ff' }}>
          PLT-ACMS
        </Text>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Badge count={0} size="small">
            <Button type="text" icon={<BellOutlined />} size="small" />
          </Badge>
          <Avatar
            icon={<UserOutlined />}
            size="small"
            onClick={() => setProfileDrawerVisible(true)}
            style={{ cursor: 'pointer' }}
          />
        </div>
      </Header>

      {/* Main Content with Animation */}
      <Content
        className="main-content-mobile"
        style={{
          padding: 16,
          paddingBottom: 80, // Space for bottom nav
          minHeight: 'calc(100vh - 56px)',
          background: '#f5f5f5',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </Content>

      {/* Mobile Bottom Navigation */}
      <BottomNavigation />

      <ProfileDrawer
        visible={profileDrawerVisible}
        onClose={() => setProfileDrawerVisible(false)}
      />
    </Layout>
  );
}

ResponsiveLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
