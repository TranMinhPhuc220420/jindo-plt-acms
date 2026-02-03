import { useState, useEffect, useCallback, memo } from 'react';
import {
  Modal,
  Drawer,
  Button,
  Space,
  Typography,
  Spin,
  Result,
  Skeleton,
  Tooltip,
  message,
} from 'antd';
import {
  CloseOutlined,
  DownloadOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileImageOutlined,
  ReloadOutlined,
  ExpandOutlined,
} from '@ant-design/icons';
import DocViewer, { DocViewerRenderers } from '@cyntler/react-doc-viewer';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import useResponsive from '../hooks/useResponsive';
import documentService from '../services/documents';

const { Title, Text } = Typography;

// File type icons
const FILE_ICONS = {
  pdf: <FilePdfOutlined style={{ fontSize: 48, color: '#ff4d4f' }} />,
  doc: <FileWordOutlined style={{ fontSize: 48, color: '#1890ff' }} />,
  docx: <FileWordOutlined style={{ fontSize: 48, color: '#1890ff' }} />,
  xls: <FileExcelOutlined style={{ fontSize: 48, color: '#52c41a' }} />,
  xlsx: <FileExcelOutlined style={{ fontSize: 48, color: '#52c41a' }} />,
  ppt: <FilePptOutlined style={{ fontSize: 48, color: '#fa8c16' }} />,
  pptx: <FilePptOutlined style={{ fontSize: 48, color: '#fa8c16' }} />,
  jpg: <FileImageOutlined style={{ fontSize: 48, color: '#722ed1' }} />,
  jpeg: <FileImageOutlined style={{ fontSize: 48, color: '#722ed1' }} />,
  png: <FileImageOutlined style={{ fontSize: 48, color: '#722ed1' }} />,
  gif: <FileImageOutlined style={{ fontSize: 48, color: '#722ed1' }} />,
  default: <FileTextOutlined style={{ fontSize: 48, color: '#8c8c8c' }} />,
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
 * PreviewerSkeleton Component
 * Loading skeleton for document preview
 */
const PreviewerSkeleton = memo(function PreviewerSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        minHeight: 400,
      }}
    >
      <Skeleton.Avatar active size={80} shape="square" style={{ marginBottom: 24 }} />
      <Skeleton active paragraph={{ rows: 1, width: 200 }} title={false} />
      <div style={{ width: '100%', maxWidth: 600, marginTop: 24 }}>
        <Skeleton.Input active block style={{ height: 300 }} />
      </div>
    </motion.div>
  );
});

/**
 * UnsupportedPreview Component
 * Fallback for unsupported file types
 */
const UnsupportedPreview = memo(function UnsupportedPreview({ 
  fileName, 
  fileSize, 
  extension,
  onDownload 
}) {
  const icon = FILE_ICONS[extension] || FILE_ICONS.default;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Result
        icon={icon}
        title="Không hỗ trợ xem trước"
        subTitle={
          <Space direction="vertical" size={4}>
            <Text>{fileName}</Text>
            <Text type="secondary">{formatFileSize(fileSize)}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Định dạng file .{extension} không hỗ trợ xem trước trực tiếp.
            </Text>
          </Space>
        }
        extra={
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={onDownload}
            size="large"
          >
            Tải xuống để xem
          </Button>
        }
      />
    </motion.div>
  );
});

UnsupportedPreview.propTypes = {
  fileName: PropTypes.string.isRequired,
  fileSize: PropTypes.number,
  extension: PropTypes.string,
  onDownload: PropTypes.func.isRequired,
};

/**
 * ErrorPreview Component
 * Error state for failed preview
 */
const ErrorPreview = memo(function ErrorPreview({ errorMessage, onRetry, onDownload }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Result
        status="error"
        title="Không thể tải xem trước"
        subTitle={errorMessage || 'Đã xảy ra lỗi khi tải file. Vui lòng thử lại.'}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={onRetry}>
              Thử lại
            </Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={onDownload}>
              Tải xuống
            </Button>
          </Space>
        }
      />
    </motion.div>
  );
});

ErrorPreview.propTypes = {
  errorMessage: PropTypes.string,
  onRetry: PropTypes.func.isRequired,
  onDownload: PropTypes.func.isRequired,
};

/**
 * PreviewHeader Component
 * Header with document info and actions
 */
const PreviewHeader = memo(function PreviewHeader({
  title,
  fileName,
  fileSize,
  isFullscreen,
  onFullscreenToggle,
  onDownload,
  onClose,
  isMobile,
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: isMobile ? '12px 16px' : '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        background: '#fafafa',
      }}
    >
      <div style={{ flex: 1, minWidth: 0, marginRight: 16 }}>
        <Title level={5} style={{ margin: 0 }} ellipsis>
          {title}
        </Title>
        <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
          {fileName} • {formatFileSize(fileSize)}
        </Text>
      </div>

      <Space size={isMobile ? 4 : 8}>
        {!isMobile && (
          <Tooltip title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}>
            <Button
              type="text"
              icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              onClick={onFullscreenToggle}
            />
          </Tooltip>
        )}
        <Tooltip title="Tải xuống">
          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={onDownload}
          />
        </Tooltip>
        <Tooltip title="Đóng">
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        </Tooltip>
      </Space>
    </div>
  );
});

PreviewHeader.propTypes = {
  title: PropTypes.string.isRequired,
  fileName: PropTypes.string.isRequired,
  fileSize: PropTypes.number,
  isFullscreen: PropTypes.bool,
  onFullscreenToggle: PropTypes.func.isRequired,
  onDownload: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  isMobile: PropTypes.bool,
};

/**
 * DocumentViewerContent Component
 * Renders the actual document viewer
 * Fetches file via authenticated request and creates blob URL
 */
const DocumentViewerContent = memo(function DocumentViewerContent({
  documentId,
  mimeType,
  fileName,
  onLoading,
  onError,
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [blobUrl, setBlobUrl] = useState(null);
  const [fetchError, setFetchError] = useState(null);

  // Fetch file blob with credentials on mount
  useEffect(() => {
    let isMounted = true;
    let objectUrl = null;

    const fetchBlob = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);
        
        // Fetch file through authenticated API
        const blob = await documentService.getPreviewBlob(documentId);
        
        if (!isMounted) return;
        
        // Create object URL from blob
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      } catch (err) {
        console.error('Failed to fetch document blob:', err);
        if (isMounted) {
          setFetchError(err);
          onError?.(err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
          onLoading?.(false);
        }
      }
    };

    fetchBlob();

    // Cleanup: revoke object URL on unmount
    return () => {
      isMounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [documentId, onError, onLoading]);

  // Show loading while fetching
  if (isLoading) {
    return (
      <div 
        style={{ 
          flex: 1, 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 400,
        }}
      >
        <Spin size="large" tip="Đang tải tài liệu..." />
      </div>
    );
  }

  // Show error if fetch failed
  if (fetchError || !blobUrl) {
    return (
      <div 
        style={{ 
          flex: 1, 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 400,
        }}
      >
        <Result
          status="error"
          title="Không thể tải tài liệu"
          subTitle="Vui lòng thử lại hoặc tải xuống để xem."
        />
      </div>
    );
  }

  const documents = [
    {
      uri: blobUrl,
      fileType: getFileTypeFromMime(mimeType),
      fileName: fileName,
    },
  ];

  return (
    <div 
      style={{ 
        flex: 1, 
        overflow: 'auto',
        position: 'relative',
        minHeight: 400,
        // Enable touch scrolling and pinch-to-zoom on mobile
        touchAction: 'pan-x pan-y pinch-zoom',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      <DocViewer
        documents={documents}
        pluginRenderers={DocViewerRenderers}
        config={{
          header: {
            disableHeader: true,
            disableFileName: true,
          },
          loadingRenderer: {
            overrideComponent: () => null,
          },
        }}
        style={{
          width: '100%',
          height: '100%',
          minHeight: 400,
        }}
      />
    </div>
  );
});

DocumentViewerContent.propTypes = {
  documentId: PropTypes.number.isRequired,
  mimeType: PropTypes.string.isRequired,
  fileName: PropTypes.string.isRequired,
  onLoading: PropTypes.func,
  onError: PropTypes.func,
};

// Helper function to get file type from MIME
function getFileTypeFromMime(mimeType) {
  const mimeMap = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-powerpoint': 'ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
  };
  return mimeMap[mimeType] || 'txt';
}

/**
 * DocumentPreviewer Component
 * Full-featured document preview modal/drawer
 */
export default function DocumentPreviewer({
  visible,
  document: doc,
  onClose,
}) {
  const { isMobile } = useResponsive();
  const [loading, setLoading] = useState(true);
  const [previewInfo, setPreviewInfo] = useState(null);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch preview info when document changes
  const fetchPreviewInfo = useCallback(async () => {
    if (!doc?.id) return;

    setLoading(true);
    setError(null);
    setPreviewInfo(null);

    try {
      const info = await documentService.getPreviewInfo(doc.id);
      setPreviewInfo(info);
    } catch (err) {
      console.error('Failed to fetch preview info:', err);
      setError(err.response?.data?.message || 'Không thể tải thông tin xem trước');
    } finally {
      setLoading(false);
    }
  }, [doc?.id]);

  useEffect(() => {
    if (visible && doc?.id) {
      fetchPreviewInfo();
    }
  }, [visible, doc?.id, fetchPreviewInfo]);

  // Handle download
  const handleDownload = useCallback(async () => {
    if (!doc?.id) return;
    
    try {
      await documentService.downloadDocument(doc.id, doc.file_name);
      message.success('Đang tải xuống...');
    } catch (err) {
      console.error('Download failed:', err);
      message.error('Không thể tải xuống file');
    }
  }, [doc?.id, doc?.file_name]);

  // Handle fullscreen toggle
  const handleFullscreenToggle = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  // Listen for fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Handle close
  const handleClose = useCallback(() => {
    // Exit fullscreen if active
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    }
    onClose?.();
  }, [onClose]);

  // Handle viewer error
  const handleViewerError = useCallback((err) => {
    console.error('Viewer error:', err);
    setError('Không thể hiển thị tài liệu. Vui lòng thử tải xuống.');
  }, []);

  // Render content
  const renderContent = () => {
    if (loading) {
      return <PreviewerSkeleton />;
    }

    if (error) {
      return (
        <ErrorPreview
          errorMessage={error}
          onRetry={fetchPreviewInfo}
          onDownload={handleDownload}
        />
      );
    }

    if (!previewInfo?.supported) {
      return (
        <UnsupportedPreview
          fileName={previewInfo?.file_name || doc?.file_name}
          fileSize={previewInfo?.file_size || doc?.file_size}
          extension={previewInfo?.extension || doc?.file_name?.split('.').pop()}
          onDownload={handleDownload}
        />
      );
    }

    if (!doc?.id) {
      return <></>;
    }

    return (
      <DocumentViewerContent
        documentId={doc.id}
        mimeType={previewInfo.mime_type}
        fileName={previewInfo.file_name}
        onError={handleViewerError}
      />
    );
  };

  // Common modal/drawer props
  const containerProps = {
    open: visible,
    onClose: handleClose,
    destroyOnClose: true,
    styles: { body: { padding: 0, display: 'flex', flexDirection: 'column' } },
  };

  // Mobile: Use Drawer (bottom sheet style)
  if (isMobile) {
    return (
      <Drawer
        {...containerProps}
        placement="bottom"
        height="95vh"
        title={null}
        closable={false}
        style={{ borderRadius: '16px 16px 0 0' }}
      >
        <PreviewHeader
          title={doc?.title || 'Xem tài liệu'}
          fileName={previewInfo?.file_name || doc?.file_name || ''}
          fileSize={previewInfo?.file_size || doc?.file_size}
          isFullscreen={isFullscreen}
          onFullscreenToggle={handleFullscreenToggle}
          onDownload={handleDownload}
          onClose={handleClose}
          isMobile
        />
        <div style={{ flex: 1, overflow: 'auto' }}>
          {renderContent()}
        </div>
      </Drawer>
    );
  }

  // Desktop: Use Modal
  return (
    <Modal
      {...containerProps}
      width={isFullscreen ? '100vw' : '90vw'}
      style={{ 
        maxWidth: isFullscreen ? 'none' : 1400,
        top: isFullscreen ? 0 : 20,
        padding: 0,
      }}
      title={null}
      footer={null}
      closable={false}
      centered={!isFullscreen}
      wrapClassName={isFullscreen ? 'preview-fullscreen-modal' : ''}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: isFullscreen ? '100vh' : 'calc(90vh - 40px)',
          maxHeight: isFullscreen ? '100vh' : 800,
        }}
      >
        <PreviewHeader
          title={doc?.title || 'Xem tài liệu'}
          fileName={previewInfo?.file_name || doc?.file_name || ''}
          fileSize={previewInfo?.file_size || doc?.file_size}
          isFullscreen={isFullscreen}
          onFullscreenToggle={handleFullscreenToggle}
          onDownload={handleDownload}
          onClose={handleClose}
        />
        <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
          {renderContent()}
        </div>
      </div>
    </Modal>
  );
}

DocumentPreviewer.propTypes = {
  visible: PropTypes.bool,
  document: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string,
    file_name: PropTypes.string,
    file_size: PropTypes.number,
    mime_type: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
};

// Export skeleton for external use
export { PreviewerSkeleton };
