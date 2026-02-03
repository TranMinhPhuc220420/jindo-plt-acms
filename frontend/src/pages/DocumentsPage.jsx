import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Typography,
  Table,
  Button,
  Space,
  Tag,
  Tooltip,
  Popconfirm,
  message,
  Empty,
  FloatButton,
} from 'antd';
import {
  PlusOutlined,
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import useResponsive from '../hooks/useResponsive';
import FilterBar from '../components/FilterBar';
import DocumentUploadModal from '../components/DocumentUploadModal';
import DocumentCard from '../components/DocumentCard';
import DocumentPreviewer from '../components/DocumentPreviewer';
import { DocumentCardSkeleton, TableSkeleton } from '../components/Skeletons';
import documentService from '../services/documents';

const { Title, Text } = Typography;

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
  if (mimeType?.includes('pdf')) return <FilePdfOutlined style={{ color: '#ff4d4f' }} />;
  if (mimeType?.includes('word')) return <FileWordOutlined style={{ color: '#1890ff' }} />;
  if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) 
    return <FileExcelOutlined style={{ color: '#52c41a' }} />;
  if (mimeType?.includes('powerpoint') || mimeType?.includes('presentation'))
    return <FilePptOutlined style={{ color: '#fa8c16' }} />;
  return <FileTextOutlined />;
};

// Format file size
const formatFileSize = (bytes) => {
  if (!bytes) return '-';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toFixed(1)} ${units[i]}`;
};

/**
 * DocumentsPage Component
 * Main page for document management with filtering and CRUD operations
 */
export default function DocumentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { isMobile } = useResponsive();
  const listRef = useRef(null);

  // Pull to refresh state
  const [refreshing, setRefreshing] = useState(false);
  const [pullStartY, setPullStartY] = useState(0);
  const [pulling, setPulling] = useState(false);

  // State
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    type: searchParams.get('type') || null,
  });
  const [sortInfo, setSortInfo] = useState({
    field: 'created_at',
    order: 'desc',
  });
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  
  // Preview state
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);

  // Load documents
  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        page: pagination.current,
        per_page: pagination.pageSize,
        sort_field: sortInfo.field,
        sort_order: sortInfo.order,
        ...filters,
      };

      // Remove null/empty values
      Object.keys(params).forEach((key) => {
        if (params[key] === null || params[key] === '') {
          delete params[key];
        }
      });

      const response = await documentService.getDocuments(params);
      
      setDocuments(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta.total,
      }));
    } catch (error) {
      console.error('Failed to load documents:', error);
      message.error('Không thể tải danh sách tài liệu');
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, sortInfo, filters]);

  // Load on mount and when dependencies change
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Handle filter changes
  const handleFilterChange = (newFilters) => {
    console.log(newFilters);
    
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Handle table change (pagination, sorting)
  const handleTableChange = (paginationInfo, _, sorter) => {
    setPagination({
      ...pagination,
      current: paginationInfo.current,
      pageSize: paginationInfo.pageSize,
    });

    if (sorter.field) {
      setSortInfo({
        field: sorter.field,
        order: sorter.order === 'ascend' ? 'asc' : 'desc',
      });
    }
  };

  // Handle document download
  const handleDownload = async (document) => {
    try {
      await documentService.downloadDocument(document.id, document.file_name);
      message.success('Tải file thành công!');
    } catch (error) {
      message.error('Không thể tải file');
    }
  };

  // Handle document delete
  const handleDelete = async (document) => {
    try {
      await documentService.deleteDocument(document.id);
      message.success('Xóa tài liệu thành công!');
      loadDocuments();
    } catch (error) {
      message.error('Không thể xóa tài liệu');
    }
  };

  // Handle edit - navigate to dedicated edit page
  const handleEdit = (document) => {
    navigate(`/documents/${document.id}/edit`);
  };

  // Handle preview - open document previewer
  const handlePreview = useCallback((document) => {
    setPreviewDocument(document);
    setPreviewVisible(true);
  }, []);

  // Handle preview close
  const handlePreviewClose = useCallback(() => {
    setPreviewVisible(false);
    setPreviewDocument(null);
  }, []);

  // Handle modal close
  const handleModalClose = () => {
    setUploadModalVisible(false);
  };

  // Handle upload success
  const handleUploadSuccess = () => {
    loadDocuments();
  };

  // Pull to refresh handlers (mobile)
  const handleTouchStart = (e) => {
    if (listRef.current?.scrollTop === 0) {
      setPullStartY(e.touches[0].clientY);
      setPulling(true);
    }
  };

  const handleTouchEnd = async () => {
    if (pulling && refreshing) {
      await handleRefresh();
    }
    setPulling(false);
    setRefreshing(false);
  };

  const handleTouchMove = (e) => {
    if (pulling && listRef.current?.scrollTop === 0) {
      const pullDistance = e.touches[0].clientY - pullStartY;
      if (pullDistance > 80) {
        setRefreshing(true);
      }
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
    message.success('Đã cập nhật danh sách');
  };

  // Table columns
  const columns = [
    {
      title: 'Tài liệu',
      key: 'document',
      fixed: 'left',
      width: 300,
      render: (_, record) => (
        <Space>
          {getFileIcon(record.mime_type)}
          <div>
            <Text strong style={{ display: 'block' }}>{record.title}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.file_name}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      width: 130,
      render: (type) => (
        <Tag color={TYPE_COLORS[type]}>{TYPE_LABELS[type]}</Tag>
      ),
    },
    {
      title: 'Môn học',
      key: 'subject',
      width: 150,
      render: (_, record) => (
        <Tooltip title={record.subject?.name}>
          <Tag>{record.subject?.code}</Tag>
        </Tooltip>
      ),
    },
    {
      title: 'Lớp',
      key: 'class',
      width: 120,
      render: (_, record) => record.school_class?.name,
    },
    {
      title: 'Trường',
      key: 'school',
      width: 150,
      render: (_, record) => (
        <Text ellipsis style={{ maxWidth: 140 }}>
          {record.school_class?.school?.name}
        </Text>
      ),
    },
    {
      title: 'Học kỳ',
      key: 'context',
      width: 180,
      render: (_, record) => {
        const ctx = record.academic_context;
        return ctx ? `${ctx.year} - HK${ctx.semester}` : '-';
      },
    },
    {
      title: 'Kích thước',
      dataIndex: 'file_size',
      key: 'file_size',
      width: 100,
      sorter: true,
      render: (size) => formatFileSize(size),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      sorter: true,
      render: (date) => new Date(date).toLocaleDateString('vi-VN'),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      fixed: 'right',
      width: 160,
      render: (_, record) => {
        const menuItems = [
          {
            key: 'preview',
            icon: <EyeOutlined />,
            label: 'Xem nhanh',
            onClick: () => handlePreview(record),
          },
          {
            key: 'download',
            icon: <DownloadOutlined />,
            label: 'Tải xuống',
            onClick: () => handleDownload(record),
          },
          {
            key: 'edit',
            icon: <EditOutlined />,
            label: 'Chỉnh sửa',
            onClick: () => handleEdit(record),
          },
          { type: 'divider' },
          {
            key: 'delete',
            icon: <DeleteOutlined />,
            label: 'Xóa',
            danger: true,
            onClick: () => {}, // Handled by Popconfirm
          },
        ];

        return (
          <Space>
            <Tooltip title="Xem nhanh">
              <Button
                type="text"
                icon={<EyeOutlined />}
                onClick={() => handlePreview(record)}
              />
            </Tooltip>
            <Tooltip title="Tải xuống">
              <Button
                type="text"
                icon={<DownloadOutlined />}
                onClick={() => handleDownload(record)}
              />
            </Tooltip>
            <Tooltip title="Chỉnh sửa">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              />
            </Tooltip>
            <Popconfirm
              title="Xóa tài liệu"
              description="Bạn có chắc muốn xóa tài liệu này?"
              onConfirm={() => handleDelete(record)}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Xóa">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
          Quản lý tài liệu
        </Title>
        {!isMobile && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/documents/create')}
          >
            Tải lên tài liệu
          </Button>
        )}
      </motion.div>

      {/* Filter Bar */}
      <FilterBar onFilterChange={handleFilterChange} loading={loading} />

      {/* Mobile: Card List with Pull to Refresh */}
      {isMobile && (
        <div
          ref={listRef}
          className="responsive-card-list"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ minHeight: 200 }}
        >
          {/* Pull to refresh indicator */}
          <AnimatePresence>
            {refreshing && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 50, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#1890ff',
                }}
              >
                <ReloadOutlined spin style={{ marginRight: 8 }} />
                Đang tải...
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <DocumentCardSkeleton count={5} />
          ) : documents.length === 0 ? (
            <Empty
              description="Chưa có tài liệu nào"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <AnimatePresence>
              {documents.map((doc, index) => (
                <DocumentCard
                  key={doc.id}
                  document={doc}
                  index={index}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onDownload={handleDownload}
                  onPreview={handlePreview}
                />
              ))}
            </AnimatePresence>
          )}

          {/* Load more / Pagination info */}
          {documents.length > 0 && (
            <div style={{ textAlign: 'center', padding: 16, color: '#999' }}>
              Hiển thị {documents.length} / {pagination.total} tài liệu
            </div>
          )}
        </div>
      )}

      {/* Desktop: Table View */}
      {!isMobile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {loading ? (
            <TableSkeleton rows={8} columns={8} />
          ) : (
            <Table
              columns={columns}
              dataSource={documents}
              rowKey="id"
              loading={false}
              pagination={{
                ...pagination,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} của ${total} tài liệu`,
              }}
              onChange={handleTableChange}
              scroll={{ x: 1400 }}
              size="middle"
            />
          )}
        </motion.div>
      )}

      {/* Mobile: Floating Action Button */}
      {isMobile && (
        <FloatButton
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/documents/create')}
          style={{ right: 24, bottom: 100 }}
        />
      )}

      {/* Upload Modal */}
      <DocumentUploadModal
        visible={uploadModalVisible}
        onClose={handleModalClose}
        onSuccess={handleUploadSuccess}
      />

      {/* Document Preview Modal/Drawer */}
      <DocumentPreviewer
        visible={previewVisible}
        document={previewDocument}
        onClose={handlePreviewClose}
      />
    </div>
  );
}
