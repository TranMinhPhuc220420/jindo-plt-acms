import { Card, Tag, Typography, Space, Button, Dropdown, Popconfirm, message } from 'antd';
import {
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  ShareAltOutlined,
  CopyOutlined,
  EyeOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  BankOutlined,
  TeamOutlined,
  BookOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

const { Text, Paragraph } = Typography;

// Document type colors
const TYPE_COLORS = {
  syllabus: 'blue',
  teaching_schedule: 'green',
  lesson_plan: 'orange',
  examination_paper: 'red',
};

// Document type labels (Vietnamese)
const TYPE_LABELS = {
  syllabus: 'Giáo trình',
  teaching_schedule: 'Lịch giảng dạy',
  lesson_plan: 'Giáo án',
  examination_paper: 'Đề thi',
};

// File icon by mime type
const getFileIcon = (mimeType) => {
  if (mimeType?.includes('pdf')) return <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: 32 }} />;
  if (mimeType?.includes('word')) return <FileWordOutlined style={{ color: '#1890ff', fontSize: 32 }} />;
  if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) 
    return <FileExcelOutlined style={{ color: '#52c41a', fontSize: 32 }} />;
  if (mimeType?.includes('powerpoint') || mimeType?.includes('presentation'))
    return <FilePptOutlined style={{ color: '#fa8c16', fontSize: 32 }} />;
  return <FileTextOutlined style={{ fontSize: 32 }} />;
};

// Format file size
const formatFileSize = (bytes) => {
  if (!bytes) return '-';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(1)} ${units[i]}`;
};

/**
 * DocumentCard Component
 * Mobile-optimized card view for documents
 */
export default function DocumentCard({
  document,
  onEdit,
  onDelete,
  onDownload,
  onPreview,
  index = 0,
}) {
  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/documents/${document.id}`;
      await navigator.clipboard.writeText(shareUrl);
      message.success('Đã sao chép liên kết');
    } catch {
      message.error('Không thể sao chép liên kết');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: `${TYPE_LABELS[document.type]} - ${document.subject?.name}`,
          url: `${window.location.origin}/documents/${document.id}`,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          message.error('Không thể chia sẻ');
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const moreMenuItems = [
    {
      key: 'preview',
      icon: <EyeOutlined />,
      label: 'Xem nhanh',
      onClick: () => onPreview?.(document),
    },
    {
      key: 'copy',
      icon: <CopyOutlined />,
      label: 'Sao chép liên kết',
      onClick: handleCopyLink,
    },
    {
      key: 'share',
      icon: <ShareAltOutlined />,
      label: 'Chia sẻ',
      onClick: handleShare,
    },
    {
      type: 'divider',
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Chỉnh sửa',
      onClick: () => onEdit?.(document),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.2 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="document-card"
        style={{ marginBottom: 12 }}
        styles={{ body: { padding: 16 } }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              padding: 12,
              background: '#f5f5f5',
              borderRadius: 8,
              flexShrink: 0,
            }}
          >
            {getFileIcon(document.mime_type)}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <Paragraph
              strong
              style={{ marginBottom: 4, fontSize: 15 }}
              ellipsis={{ rows: 2 }}
            >
              {document.title}
            </Paragraph>
            <Space size={8}>
              <Tag color={TYPE_COLORS[document.type]}>
                {TYPE_LABELS[document.type]}
              </Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {formatFileSize(document.file_size)}
              </Text>
            </Space>
          </div>

          <Dropdown menu={{ items: moreMenuItems }} trigger={['click']}>
            <Button type="text" icon={<MoreOutlined />} size="small" />
          </Dropdown>
        </div>

        {/* 6-Axis Metadata */}
        <div className="document-card-meta">
          {document.school_class?.school && (
            <div className="document-card-meta-item">
              <BankOutlined />
              <span>{document.school_class.school.name}</span>
            </div>
          )}
          {document.school_class && (
            <div className="document-card-meta-item">
              <TeamOutlined />
              <span>{document.school_class.name}</span>
            </div>
          )}
          {document.subject && (
            <div className="document-card-meta-item">
              <BookOutlined />
              <span>{document.subject.name}</span>
            </div>
          )}
          {document.academic_context && (
            <div className="document-card-meta-item">
              <CalendarOutlined />
              <span>
                {document.academic_context.year} - HK{document.academic_context.semester}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginTop: 16,
            paddingTop: 12,
            borderTop: '1px solid #f0f0f0',
          }}
        >
          <Button
            icon={<EyeOutlined />}
            onClick={() => onPreview?.(document)}
          >
            Xem
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => onDownload?.(document)}
            style={{ flex: 1 }}
          >
            Tải xuống
          </Button>
          <Popconfirm
            title="Xóa tài liệu"
            description="Bạn có chắc chắn muốn xóa tài liệu này?"
            onConfirm={() => onDelete?.(document)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </div>
      </Card>
    </motion.div>
  );
}

DocumentCard.propTypes = {
  document: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    file_size: PropTypes.number,
    mime_type: PropTypes.string,
    file_name: PropTypes.string,
    subject: PropTypes.shape({
      name: PropTypes.string,
    }),
    school_class: PropTypes.shape({
      name: PropTypes.string,
      school: PropTypes.shape({
        name: PropTypes.string,
      }),
    }),
    academic_context: PropTypes.shape({
      year: PropTypes.string,
      semester: PropTypes.number,
    }),
  }).isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onDownload: PropTypes.func,
  onPreview: PropTypes.func,
  index: PropTypes.number,
};
