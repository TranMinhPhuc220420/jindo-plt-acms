import { Typography, Card, Row, Col, Button, Space } from 'antd';
import { 
  BookOutlined, 
  CalendarOutlined, 
  FileTextOutlined, 
  FormOutlined,
  SettingOutlined,
  FolderOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import useResponsive from '../hooks/useResponsive';
import { DashboardCardSkeleton } from '../components/Skeletons';

const { Title, Text } = Typography;

/**
 * Dashboard Page Component
 * Main landing page after authentication
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isMobile } = useResponsive();

  const documentTypes = [
    {
      key: 'syllabus',
      title: 'Giáo trình',
      subtitle: 'Syllabus',
      icon: <BookOutlined style={{ fontSize: isMobile ? 28 : 32 }} />,
      color: '#1890ff',
    },
    {
      key: 'teaching_schedule',
      title: 'Lịch giảng dạy',
      subtitle: 'Teaching Schedule',
      icon: <CalendarOutlined style={{ fontSize: isMobile ? 28 : 32 }} />,
      color: '#52c41a',
    },
    {
      key: 'lesson_plan',
      title: 'Giáo án',
      subtitle: 'Lesson Plans',
      icon: <FileTextOutlined style={{ fontSize: isMobile ? 28 : 32 }} />,
      color: '#faad14',
    },
    {
      key: 'examination_paper',
      title: 'Đề thi',
      subtitle: 'Examination Papers',
      icon: <FormOutlined style={{ fontSize: isMobile ? 28 : 32 }} />,
      color: '#eb2f96',
    },
  ];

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
          <Space>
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

      {/* Document Type Cards */}
      <Row gutter={[16, 16]}>
        {documentTypes.map((type, index) => (
          <Col xs={12} sm={12} lg={6} key={type.key}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                hoverable
                style={{ 
                  textAlign: 'center',
                  borderTop: `3px solid ${type.color}`,
                }}
                styles={{ body: { padding: isMobile ? 16 : 24 } }}
                onClick={() => navigate(`/documents?type=${type.key}`)}
              >
                <div style={{ color: type.color, marginBottom: isMobile ? 12 : 16 }}>
                  {type.icon}
                </div>
                <Title level={isMobile ? 5 : 4} style={{ marginBottom: 4 }}>
                  {type.title}
                </Title>
                {!isMobile && <Text type="secondary">{type.subtitle}</Text>}
              </Card>
            </motion.div>
          </Col>
        ))}
      </Row>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
      >
        <Card style={{ marginTop: 24 }}>
          <Title level={4} style={{ marginBottom: 16 }}>Thống kê nhanh</Title>
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={6}>
              <div style={{ textAlign: 'center' }}>
                <Title level={isMobile ? 3 : 2} style={{ margin: 0, color: '#1890ff' }}>0</Title>
                <Text type="secondary" style={{ fontSize: isMobile ? 12 : 14 }}>Tổng tài liệu</Text>
              </div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ textAlign: 'center' }}>
                <Title level={isMobile ? 3 : 2} style={{ margin: 0, color: '#52c41a' }}>0</Title>
                <Text type="secondary" style={{ fontSize: isMobile ? 12 : 14 }}>Học kỳ này</Text>
              </div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ textAlign: 'center' }}>
                <Title level={isMobile ? 3 : 2} style={{ margin: 0, color: '#faad14' }}>0</Title>
                <Text type="secondary" style={{ fontSize: isMobile ? 12 : 14 }}>Môn học</Text>
              </div>
            </Col>
            <Col xs={12} sm={6}>
              <div style={{ textAlign: 'center' }}>
                <Title level={isMobile ? 3 : 2} style={{ margin: 0, color: '#eb2f96' }}>0</Title>
                <Text type="secondary" style={{ fontSize: isMobile ? 12 : 14 }}>Lớp học</Text>
              </div>
            </Col>
          </Row>
        </Card>
      </motion.div>
    </div>
  );
}
