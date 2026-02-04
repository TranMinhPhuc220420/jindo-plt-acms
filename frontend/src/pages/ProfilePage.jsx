import { useState, useEffect, useCallback } from 'react';
import { 
  Typography, 
  Card, 
  Tabs, 
  Form, 
  Input, 
  Button, 
  message, 
  Space,
  Avatar,
  Divider,
  Alert,
  Modal,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  SaveOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import useResponsive from '../hooks/useResponsive';
import profileService from '../services/profile';

const { Title, Text } = Typography;

/**
 * Profile Page Component
 * Allows users to update personal information and change password
 */
export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { isMobile } = useResponsive();

  // Forms
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  // State
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileDirty, setProfileDirty] = useState(false);
  const [activeTab, setActiveTab] = useState('info');

  // Initialize profile form with user data
  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
      });
    }
  }, [user, profileForm]);

  // Track profile form changes
  const handleProfileValuesChange = useCallback(() => {
    const values = profileForm.getFieldsValue();
    const isDirty = values.name !== user?.name || values.email !== user?.email;
    setProfileDirty(isDirty);
  }, [profileForm, user]);

  // Handle profile update
  const handleProfileSubmit = async (values) => {
    setProfileLoading(true);
    try {
      const response = await profileService.updateProfile({
        name: values.name,
        email: values.email,
      });

      // Update local auth state
      updateUser(response.user);
      setProfileDirty(false);
      message.success('Cập nhật thông tin thành công!');
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.email?.[0] ||
                          error.response?.data?.errors?.name?.[0] ||
                          'Cập nhật thất bại. Vui lòng thử lại.';
      message.error(errorMessage);
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle password update
  const handlePasswordSubmit = async (values) => {
    setPasswordLoading(true);
    try {
      await profileService.updatePassword({
        current_password: values.current_password,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });

      passwordForm.resetFields();
      message.success('Đổi mật khẩu thành công!');
    } catch (error) {
      console.error('Password update error:', error);
      
      // Handle validation errors
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const fieldErrors = [];
        
        if (errors.current_password) {
          fieldErrors.push({
            name: 'current_password',
            errors: errors.current_password,
          });
        }
        if (errors.password) {
          fieldErrors.push({
            name: 'password',
            errors: errors.password,
          });
        }
        
        if (fieldErrors.length > 0) {
          passwordForm.setFields(fieldErrors);
        }
      } else {
        const errorMessage = error.response?.data?.message || 
                            'Đổi mật khẩu thất bại. Vui lòng thử lại.';
        message.error(errorMessage);
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle cancel with dirty state check
  const handleCancelProfile = () => {
    if (profileDirty) {
      Modal.confirm({
        title: 'Hủy thay đổi?',
        icon: <ExclamationCircleOutlined />,
        content: 'Bạn có thay đổi chưa được lưu. Bạn có chắc muốn hủy?',
        okText: 'Hủy thay đổi',
        cancelText: 'Tiếp tục chỉnh sửa',
        onOk: () => {
          profileForm.setFieldsValue({
            name: user?.name,
            email: user?.email,
          });
          setProfileDirty(false);
        },
      });
    } else {
      profileForm.setFieldsValue({
        name: user?.name,
        email: user?.email,
      });
    }
  };

  // Get user initials for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  // Password validation rules
  const passwordRules = [
    { required: true, message: 'Vui lòng nhập mật khẩu mới' },
    { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự' },
    {
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message: 'Mật khẩu phải chứa chữ hoa, chữ thường, số và ký tự đặc biệt',
    },
  ];

  // Personal Info Tab Content
  const PersonalInfoTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Form
        form={profileForm}
        layout="vertical"
        onFinish={handleProfileSubmit}
        onValuesChange={handleProfileValuesChange}
        requiredMark={false}
      >
        {/* Avatar Display */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Avatar 
            size={80} 
            style={{ 
              backgroundColor: '#1890ff',
              fontSize: 28,
              marginBottom: 12,
            }}
          >
            {getInitials(user?.name)}
          </Avatar>
          <div>
            <Text strong style={{ fontSize: 18 }}>{user?.name}</Text>
          </div>
          <Text type="secondary">{user?.email}</Text>
        </div>

        <Divider />

        <Form.Item
          name="name"
          label="Họ và tên"
          rules={[
            { required: true, message: 'Vui lòng nhập họ và tên' },
            { max: 255, message: 'Họ và tên không được vượt quá 255 ký tự' },
          ]}
        >
          <Input 
            prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} 
            placeholder="Nhập họ và tên"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không hợp lệ' },
            { max: 255, message: 'Email không được vượt quá 255 ký tự' },
          ]}
        >
          <Input 
            prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} 
            placeholder="Nhập địa chỉ email"
            size="large"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: isMobile ? 80 : 0 }}>
          <Space 
            style={{ 
              width: '100%', 
              justifyContent: isMobile ? 'stretch' : 'flex-end',
              flexDirection: isMobile ? 'column-reverse' : 'row',
            }}
          >
            <Button 
              onClick={handleCancelProfile}
              style={{ width: isMobile ? '100%' : 'auto' }}
              size="large"
            >
              Đặt lại
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={profileLoading}
              disabled={!profileDirty}
              style={{ width: isMobile ? '100%' : 'auto' }}
              size="large"
            >
              Lưu thay đổi
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </motion.div>
  );

  // Security Tab Content
  const SecurityTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Alert
        message="Bảo mật tài khoản"
        description="Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&)."
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Form
        form={passwordForm}
        layout="vertical"
        onFinish={handlePasswordSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="current_password"
          label="Mật khẩu hiện tại"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]}
        >
          <Input.Password 
            prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} 
            placeholder="Nhập mật khẩu hiện tại"
            size="large"
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mật khẩu mới"
          rules={passwordRules}
          hasFeedback
        >
          <Input.Password 
            prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} 
            placeholder="Nhập mật khẩu mới"
            size="large"
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item
          name="password_confirmation"
          label="Xác nhận mật khẩu mới"
          dependencies={['password']}
          hasFeedback
          rules={[
            { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
              },
            }),
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} 
            placeholder="Nhập lại mật khẩu mới"
            size="large"
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: isMobile ? 80 : 0 }}>
          <Button 
            type="primary" 
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={passwordLoading}
            size="large"
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            Đổi mật khẩu
          </Button>
        </Form.Item>
      </Form>
    </motion.div>
  );

  // Tab items
  const tabItems = [
    {
      key: 'info',
      label: (
        <span>
          <UserOutlined />
          {!isMobile && ' Thông tin cá nhân'}
        </span>
      ),
      children: <PersonalInfoTab />,
    },
    {
      key: 'security',
      label: (
        <span>
          <LockOutlined />
          {!isMobile && ' Bảo mật & Mật khẩu'}
        </span>
      ),
      children: <SecurityTab />,
    },
  ];

  return (
    <div style={{ 
      padding: isMobile ? '0' : '0 24px',
      maxWidth: 800,
      margin: '0 auto',
    }}>
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ marginBottom: 24 }}
      >
        <Title level={isMobile ? 4 : 3} style={{ marginBottom: 4 }}>
          Hồ sơ cá nhân
        </Title>
        <Text type="secondary">
          Quản lý thông tin cá nhân và bảo mật tài khoản
        </Text>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card
          bordered={false}
          style={{
            boxShadow: isMobile ? 'none' : '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02)',
            borderRadius: isMobile ? 0 : 8,
          }}
          bodyStyle={{ 
            padding: isMobile ? '16px' : '24px 32px',
          }}
        >
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            size={isMobile ? 'small' : 'middle'}
          />
        </Card>
      </motion.div>
    </div>
  );
}
