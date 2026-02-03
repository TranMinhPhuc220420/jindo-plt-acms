import { Drawer, Avatar, Typography, Divider, Button, Space, message } from 'antd';
import {
  UserOutlined,
  MailOutlined,
  LogoutOutlined,
  EditOutlined,
  KeyOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

/**
 * ProfileDrawer Component
 * Mobile-friendly drawer for user profile and settings
 */
export default function ProfileDrawer({ visible, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      message.success('Đăng xuất thành công');
      navigate('/login', { replace: true });
    }
    onClose();
  };

  const menuItems = [
    {
      key: 'edit-profile',
      icon: <EditOutlined />,
      label: 'Chỉnh sửa hồ sơ',
      onClick: () => {
        message.info('Tính năng đang phát triển');
      },
    },
    {
      key: 'change-password',
      icon: <KeyOutlined />,
      label: 'Đổi mật khẩu',
      onClick: () => {
        message.info('Tính năng đang phát triển');
      },
    },
    {
      key: 'notifications',
      icon: <BellOutlined />,
      label: 'Cài đặt thông báo',
      onClick: () => {
        message.info('Tính năng đang phát triển');
      },
    },
  ];

  return (
    <Drawer
      title={null}
      placement="right"
      onClose={onClose}
      open={visible}
      styles={{
        body: { padding: 0 },
        wrapper: { width: 300 },
      }}
    >
      {/* Profile Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
          padding: '32px 24px',
          textAlign: 'center',
        }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Avatar
            size={80}
            icon={<UserOutlined />}
            style={{
              backgroundColor: '#fff',
              color: '#1890ff',
              border: '4px solid rgba(255, 255, 255, 0.3)',
            }}
          />
        </motion.div>
        
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Title level={4} style={{ color: '#fff', marginTop: 16, marginBottom: 4 }}>
            {user?.name || 'User'}
          </Title>
          <Text style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
            <MailOutlined style={{ marginRight: 8 }} />
            {user?.email || 'email@example.com'}
          </Text>
        </motion.div>
      </div>

      {/* Menu Items */}
      <div style={{ padding: '16px 0' }}>
        {menuItems.map((item, index) => (
          <motion.div
            key={item.key}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 + index * 0.05 }}
          >
            <Button
              type="text"
              icon={item.icon}
              onClick={item.onClick}
              style={{
                width: '100%',
                height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                padding: '0 24px',
                fontSize: 15,
              }}
            >
              {item.label}
            </Button>
          </motion.div>
        ))}

        <Divider style={{ margin: '16px 0' }} />

        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ padding: '0 24px' }}
        >
          <Button
            type="primary"
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            block
            size="large"
          >
            Đăng xuất
          </Button>
        </motion.div>
      </div>

      {/* App Version */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 0,
          right: 0,
          textAlign: 'center',
        }}
      >
        <Text type="secondary" style={{ fontSize: 12 }}>
          PLT-ACMS v1.0.0
        </Text>
      </div>
    </Drawer>
  );
}

ProfileDrawer.propTypes = {
  visible: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
