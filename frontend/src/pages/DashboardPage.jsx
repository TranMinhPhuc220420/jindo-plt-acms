import { useState, useEffect, useCallback } from 'react';
import { Typography, Button, Space, Row, Col, message, Modal } from 'antd';
import { 
  PlusOutlined,
  FolderOutlined,
  SettingOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import useResponsive from '../hooks/useResponsive';
import documentService from '../services/documents';
import {
  StatisticCards,
  DocumentTypePieChart,
  AcademicContextColumnChart,
  RecentActivity,
} from '../components/dashboard';
import DocumentPreviewer from '../components/DocumentPreviewer';

const { Title, Text } = Typography;

/**
 * Dashboard Page Component
 * Main landing page with analytics and visualizations
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isMobile, isTablet } = useResponsive();

  // State
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  // Fetch statistics
  const fetchStatistics = useCallback(async (showRefreshMessage = false) => {
    try {
      if (showRefreshMessage) {
        setRefreshing(true);
      }
      const data = await documentService.getStatistics();
      setStats(data);
      if (showRefreshMessage) {
        message.success('Dữ liệu đã được cập nhật');
      }
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      message.error('Không thể tải dữ liệu thống kê');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Handle document preview
  const handlePreview = async (doc) => {
    try {
      const previewInfo = await documentService.getPreviewInfo(doc.id);
      if (previewInfo.supported) {
        setPreviewDoc({
          ...doc,
          ...previewInfo,
        });
        setPreviewVisible(true);
      } else {
        Modal.info({
          title: 'Không hỗ trợ xem trước',
          content: 'Định dạng file này không hỗ trợ xem trước. Bạn có thể tải xuống để xem.',
          okText: 'Đóng',
        });
      }
    } catch (error) {
      console.error('Failed to get preview info:', error);
      message.error('Không thể xem trước tài liệu');
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchStatistics(true);
  };

  return (
    <div>
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <Title level={isMobile ? 3 : 2} style={{ marginBottom: 8 }}>
            Xin chào, {user?.name?.split(' ')[0] || 'Teacher'}! 👋
          </Title>
          <Text type="secondary">
            Quản lý tài liệu học thuật dễ dàng
          </Text>
        </div>
        {!isMobile && (
          <Space wrap>
            <Button
              icon={<ReloadOutlined spin={refreshing} />}
              onClick={handleRefresh}
              loading={refreshing}
            >
              Làm mới
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => navigate('/documents/create')}
            >
              Tải lên tài liệu
            </Button>
            <Button 
              icon={<FolderOutlined />}
              onClick={() => navigate('/documents')}
            >
              Quản lý tài liệu
            </Button>
            <Button 
              icon={<SettingOutlined />}
              onClick={() => navigate('/management')}
            >
              Quản lý danh mục
            </Button>
          </Space>
        )}
      </motion.div>

      {/* Statistical Cards */}
      <div style={{ marginBottom: 24 }}>
        <StatisticCards stats={stats} loading={loading} />
      </div>

      {/* Charts Section */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <DocumentTypePieChart 
            data={stats?.by_type} 
            loading={loading} 
          />
        </Col>
        <Col xs={24} lg={12}>
          <AcademicContextColumnChart 
            data={stats?.by_year} 
            loading={loading} 
          />
        </Col>
      </Row>

      {/* Recent Activity */}
      <RecentActivity 
        data={stats?.recent} 
        loading={loading} 
        onPreview={handlePreview}
      />

      {/* Mobile Refresh Button */}
      {isMobile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            position: 'fixed',
            bottom: 80,
            right: 16,
            zIndex: 100,
          }}
        >
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={<ReloadOutlined spin={refreshing} />}
            onClick={handleRefresh}
            loading={refreshing}
            style={{
              width: 48,
              height: 48,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          />
        </motion.div>
      )}

      {/* Document Previewer Modal/Drawer */}
      {previewDoc && (
        <DocumentPreviewer
          visible={previewVisible}
          document={previewDoc}
          onClose={() => {
            setPreviewVisible(false);
            setPreviewDoc(null);
          }}
        />
      )}
    </div>
  );
}
