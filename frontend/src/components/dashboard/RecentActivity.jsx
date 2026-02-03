import { Card, List, Tag, Button, Typography, Empty, Skeleton, Space } from 'antd';
import { 
  EyeOutlined, 
  EditOutlined, 
  FileTextOutlined,
  BookOutlined,
  CalendarOutlined,
  FormOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import useResponsive from '../../hooks/useResponsive';

const { Text } = Typography;

// Document type configuration
const TYPE_CONFIG = {
  syllabus: {
    label: 'Giáo trình',
    color: 'blue',
    icon: <BookOutlined />,
  },
  teaching_schedule: {
    label: 'Lịch giảng dạy',
    color: 'green',
    icon: <CalendarOutlined />,
  },
  lesson_plan: {
    label: 'Giáo án',
    color: 'gold',
    icon: <FileTextOutlined />,
  },
  examination_paper: {
    label: 'Đề thi',
    color: 'magenta',
    icon: <FormOutlined />,
  },
};

/**
 * RecentActivity Component
 * Displays a list of recently updated documents with quick actions
 */
export default function RecentActivity({ data, loading, onPreview }) {
  const { isMobile } = useResponsive();
  const navigate = useNavigate();

  // Format relative time
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const hasData = data && data.length > 0;

  const renderItem = (item) => {
    const typeConfig = TYPE_CONFIG[item.type] || {
      label: item.type,
      color: 'default',
      icon: <FileTextOutlined />,
    };

    return (
      <List.Item
        actions={
          !isMobile
            ? [
                <Button
                  key="preview"
                  type="text"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => onPreview?.(item)}
                >
                  Xem
                </Button>,
                <Button
                  key="edit"
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/documents/${item.id}/edit`)}
                >
                  Sửa
                </Button>,
              ]
            : undefined
        }
      >
        <List.Item.Meta
          avatar={
            <div
              style={{
                width: isMobile ? 36 : 40,
                height: isMobile ? 36 : 40,
                borderRadius: 8,
                backgroundColor: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isMobile ? 16 : 18,
                color: '#8c8c8c',
              }}
            >
              {typeConfig.icon}
            </div>
          }
          title={
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <Text
                strong
                style={{
                  fontSize: isMobile ? 13 : 14,
                  maxWidth: isMobile ? 180 : 300,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={item.title}
              >
                {item.title}
              </Text>
              <Tag color={typeConfig.color} style={{ marginRight: 0 }}>
                {typeConfig.label}
              </Tag>
            </div>
          }
          description={
            <Space
              direction={isMobile ? 'vertical' : 'horizontal'}
              size={isMobile ? 2 : 16}
              style={{ marginTop: 4 }}
            >
              <Text type="secondary" style={{ fontSize: isMobile ? 11 : 12 }}>
                {item.subject_name}
              </Text>
              {item.class_name && (
                <Text type="secondary" style={{ fontSize: isMobile ? 11 : 12 }}>
                  • {item.class_name}
                </Text>
              )}
              <Text type="secondary" style={{ fontSize: isMobile ? 11 : 12 }}>
                • {formatRelativeTime(item.updated_at)}
              </Text>
            </Space>
          }
        />
        {isMobile && (
          <Space size={8} style={{ marginTop: 8 }}>
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EyeOutlined />}
              onClick={() => onPreview?.(item)}
            >
              Xem
            </Button>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => navigate(`/documents/${item.id}/edit`)}
            >
              Sửa
            </Button>
          </Space>
        )}
      </List.Item>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.4 }}
    >
      <Card
        title="Hoạt động gần đây"
        extra={
          hasData && !isMobile ? (
            <Button type="link" onClick={() => navigate('/documents')}>
              Xem tất cả
            </Button>
          ) : null
        }
        styles={{
          body: {
            padding: isMobile ? 8 : 16,
          },
        }}
      >
        {loading ? (
          <List
            itemLayout="horizontal"
            dataSource={[1, 2, 3, 4, 5]}
            renderItem={() => (
              <List.Item>
                <Skeleton avatar active paragraph={{ rows: 1 }} />
              </List.Item>
            )}
          />
        ) : hasData ? (
          <List
            itemLayout={isMobile ? 'vertical' : 'horizontal'}
            dataSource={data}
            renderItem={renderItem}
          />
        ) : (
          <Empty
            description="Chưa có hoạt động nào"
            style={{ padding: isMobile ? 24 : 40 }}
          />
        )}
      </Card>
    </motion.div>
  );
}

RecentActivity.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      type: PropTypes.string.isRequired,
      subject_name: PropTypes.string,
      class_name: PropTypes.string,
      updated_at: PropTypes.string.isRequired,
    })
  ),
  loading: PropTypes.bool,
  onPreview: PropTypes.func,
};

RecentActivity.defaultProps = {
  data: [],
  loading: false,
  onPreview: null,
};
