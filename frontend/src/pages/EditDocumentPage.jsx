import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Form,
  Input,
  Select,
  Upload,
  Typography,
  Space,
  Row,
  Col,
  Divider,
  message,
  Tag,
  Spin,
  Progress,
  Tooltip,
  Modal,
  Skeleton,
  Alert,
  Descriptions,
} from 'antd';
import {
  CalendarOutlined,
  BookOutlined,
  CloudUploadOutlined,
  SaveOutlined,
  ArrowLeftOutlined,
  InboxOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileUnknownOutlined,
  BankOutlined,
  TeamOutlined,
  ReadOutlined,
  SwapOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  EditOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import documentService from '../services/documents';
import metadataService from '../services/metadata';
import { useResponsive } from '../hooks';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

// Constants
const DOCUMENT_TYPE_LABELS = {
  syllabus: 'Giáo trình',
  teaching_schedule: 'Lịch giảng dạy',
  lesson_plan: 'Giáo án',
  examination_paper: 'Đề thi',
};

const DOCUMENT_TYPE_COLORS = {
  syllabus: 'blue',
  teaching_schedule: 'green',
  lesson_plan: 'purple',
  examination_paper: 'red',
};

const LEVEL_LABELS = {
  Associate: 'Cao đẳng',
  Bachelor: 'Đại học',
};

const SEMESTER_LABELS = {
  '1': 'Học kỳ 1',
  '2': 'Học kỳ 2',
  '3': 'Học kỳ Hè',
};

// File size limit (20MB)
const MAX_FILE_SIZE = 20 * 1024 * 1024;

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'];

/**
 * Get file icon based on file extension or mime type
 */
const getFileIcon = (fileName, size = 48) => {
  if (!fileName) return <FileUnknownOutlined style={{ fontSize: size }} />;
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf':
      return <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: size }} />;
    case 'doc':
    case 'docx':
      return <FileWordOutlined style={{ color: '#1890ff', fontSize: size }} />;
    case 'xls':
    case 'xlsx':
      return <FileExcelOutlined style={{ color: '#52c41a', fontSize: size }} />;
    case 'ppt':
    case 'pptx':
      return <FilePptOutlined style={{ color: '#fa8c16', fontSize: size }} />;
    default:
      return <FileUnknownOutlined style={{ fontSize: size }} />;
  }
};

/**
 * Format file size to human readable string
 */
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate file before upload
 */
const validateFile = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Định dạng file không được hỗ trợ. Chỉ chấp nhận: ${ALLOWED_EXTENSIONS.join(', ')}`,
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File quá lớn. Kích thước tối đa: ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }

  return { valid: true };
};

/**
 * Edit Document Page
 * Dedicated page for editing existing documents with 2-column layout
 */
export default function EditDocumentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isMobile, isTablet } = useResponsive();
  const [form] = Form.useForm();

  // State
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [document, setDocument] = useState(null);
  const [originalFormData, setOriginalFormData] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  // Metadata
  const [metadata, setMetadata] = useState({
    schools: [],
    classes: [],
    subjects: [],
    academicContexts: [],
    documentTypes: [],
  });

  // File handling
  const [showReplaceFile, setShowReplaceFile] = useState(false);
  const [newFile, setNewFile] = useState(null);
  const [filteredClasses, setFilteredClasses] = useState([]);

  // Track dirty state in ref for beforeunload
  const isDirtyRef = useRef(isDirty);
  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  // Fetch document and metadata
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch document and metadata in parallel
        const [docResponse, metadataResponse] = await Promise.all([
          documentService.getDocument(id),
          metadataService.getAll(),
        ]);

        const formData = docResponse.form_data;
        setDocument(docResponse.data);
        setMetadata({
          schools: metadataResponse.schools || [],
          classes: metadataResponse.classes || [],
          subjects: metadataResponse.subjects || [],
          academicContexts: metadataResponse.academic_contexts || [],
          documentTypes: metadataResponse.document_types || [],
        });

        // Pre-fill form with document data
        const initialValues = {
          title: formData.title,
          description: formData.description || '',
          type: formData.type,
          year: formData.year,
          semester: String(formData.semester),
          level: formData.level,
          context_id: formData.context_id,
          school_id: formData.school_id,
          class_id: formData.class_id,
          subject_id: formData.subject_id,
        };

        form.setFieldsValue(initialValues);
        setOriginalFormData(initialValues);

        // Filter classes by school
        if (formData.school_id) {
          setFilteredClasses(
            metadataResponse.classes.filter(
              (cls) => cls.school_id === formData.school_id
            )
          );
        }
      } catch (error) {
        console.error('Error fetching document:', error);
        message.error('Không thể tải thông tin tài liệu');
        // navigate('/documents');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }

  }, [id, form, navigate]);

  // Warn user before leaving page with unsaved changes (browser navigation/refresh)
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirtyRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Check if form has changes
  const checkDirty = useCallback(() => {
    if (!originalFormData) return false;
    const currentValues = form.getFieldsValue();
    const hasFormChanges = Object.keys(originalFormData).some(
      (key) => currentValues[key] !== originalFormData[key]
    );
    const hasFileChange = newFile !== null;
    return hasFormChanges || hasFileChange;
  }, [form, originalFormData, newFile]);

  // Update dirty state on form changes
  const handleFormChange = useCallback(() => {
    setIsDirty(checkDirty());
  }, [checkDirty]);

  // Handle school change - filter classes
  const handleSchoolChange = useCallback(
    (schoolId) => {
      form.setFieldValue('class_id', null);
      if (schoolId) {
        setFilteredClasses(
          metadata.classes.filter((cls) => cls.school_id === schoolId)
        );
      } else {
        setFilteredClasses([]);
      }
      handleFormChange();
    },
    [metadata.classes, form, handleFormChange]
  );

  // Handle context fields change
  const handleContextChange = useCallback(
    (field, value) => {
      const currentValues = form.getFieldsValue();
      const year = field === 'year' ? value : currentValues.year;
      const semester = field === 'semester' ? value : currentValues.semester;
      const level = field === 'level' ? value : currentValues.level;

      // Find matching context
      const context = metadata.academicContexts.find(
        (ctx) =>
          ctx.year === year &&
          String(ctx.semester) === String(semester) &&
          ctx.level === level
      );

      form.setFieldValue('context_id', context?.id || null);
      handleFormChange();
    },
    [metadata.academicContexts, form, handleFormChange]
  );

  // Handle file upload
  const handleBeforeUpload = useCallback((file) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      message.error(validation.error);
      return Upload.LIST_IGNORE;
    }
    setNewFile(file);
    setIsDirty(true);
    return false; // Prevent auto upload
  }, []);

  // Remove new file
  const handleRemoveNewFile = useCallback(() => {
    setNewFile(null);
    setIsDirty(checkDirty());
  }, [checkDirty]);

  // Cancel file replacement
  const handleCancelReplace = useCallback(() => {
    setShowReplaceFile(false);
    handleRemoveNewFile();
  }, [handleRemoveNewFile]);

  // Handle form submission
  const handleSubmit = async (values) => {
    try {
      setSaving(true);
      setUploadProgress(0);

      const formData = new FormData();

      // Add form fields
      formData.append('title', values.title);
      formData.append('type', values.type);
      formData.append('description', values.description || '');
      formData.append('context_id', values.context_id);
      formData.append('class_id', values.class_id);
      formData.append('subject_id', values.subject_id);
      formData.append('_method', 'PUT');

      // Add new file if replacing
      if (newFile) {
        formData.append('file', newFile);
      }

      await documentService.updateDocument(id, formData, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percent);
      });

      message.success('Cập nhật tài liệu thành công!');
      setIsDirty(false);
      navigate('/documents');
    } catch (error) {
      console.error('Error updating document:', error);
      const errorMsg =
        error.response?.data?.message || 'Không thể cập nhật tài liệu. Vui lòng thử lại.';
      message.error(errorMsg);
    } finally {
      setSaving(false);
      setUploadProgress(0);
    }
  };

  // Handle cancel
  const handleCancel = useCallback(() => {
    if (isDirty) {
      Modal.confirm({
        title: 'Hủy thay đổi?',
        icon: <ExclamationCircleOutlined />,
        content: 'Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn hủy không?',
        okText: 'Hủy thay đổi',
        cancelText: 'Tiếp tục chỉnh sửa',
        okType: 'danger',
        onOk: () => navigate('/documents'),
      });
    } else {
      navigate('/documents');
    }
  }, [isDirty, navigate]);

  // Download current file
  const handleDownload = useCallback(async () => {
    if (document?.file_name) {
      try {
        await documentService.downloadDocument(id, document.file_name);
      } catch (error) {
        message.error('Không thể tải file');
      }
    }
  }, [id, document]);

  // Get grouped years for select
  const years = useMemo(() => {
    return [...new Set(metadata.academicContexts.map((ctx) => ctx.year))]
      .sort()
      .reverse();
  }, [metadata.academicContexts]);

  // Loading state
  if (loading) {
    return (
      <div style={{ padding: isMobile ? 16 : 24 }}>
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      </div>
    );
  }

  // Error state - no document
  if (!document) {
    return (
      <div style={{ padding: isMobile ? 16 : 24 }}>
        <Alert
          message="Không tìm thấy tài liệu"
          description="Tài liệu bạn đang tìm kiếm không tồn tại hoặc đã bị xóa."
          type="error"
          showIcon
          action={
            <Button onClick={() => navigate('/documents')}>
              Quay lại danh sách
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ padding: isMobile ? 16 : 24 }}
    >
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Space align="center" style={{ marginBottom: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={handleCancel}
          >
            {isMobile ? '' : 'Quay lại'}
          </Button>
          <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
            <EditOutlined style={{ marginRight: 8 }} />
            Chỉnh sửa tài liệu
          </Title>
        </Space>
        {isDirty && (
          <Alert
            message="Bạn có thay đổi chưa lưu"
            type="warning"
            showIcon
            style={{ marginTop: 8 }}
          />
        )}
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        onValuesChange={handleFormChange}
        requiredMark="optional"
      >
        <Row gutter={[24, 24]}>
          {/* Left Column - Document Information */}
          <Col xs={24} lg={14}>
            <Card
              title={
                <Space>
                  <FileTextOutlined />
                  <span>Thông tin tài liệu</span>
                </Space>
              }
              style={{ marginBottom: isMobile ? 16 : 0 }}
            >
              {/* Title */}
              <Form.Item
                name="title"
                label="Tiêu đề"
                rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
              >
                <Input
                  placeholder="Nhập tiêu đề tài liệu..."
                  size="large"
                  maxLength={255}
                  showCount
                />
              </Form.Item>

              {/* Description */}
              <Form.Item name="description" label="Mô tả">
                <TextArea
                  placeholder="Mô tả ngắn về tài liệu (tùy chọn)..."
                  rows={3}
                  maxLength={1000}
                  showCount
                />
              </Form.Item>

              {/* Document Type */}
              <Form.Item
                name="type"
                label="Loại tài liệu"
                rules={[{ required: true, message: 'Vui lòng chọn loại tài liệu' }]}
              >
                <Select placeholder="Chọn loại tài liệu" size="large">
                  {metadata.documentTypes.map((type) => (
                    <Select.Option key={type.value} value={type.value}>
                      <Tag color={DOCUMENT_TYPE_COLORS[type.value]}>
                        {type.label}
                      </Tag>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Divider orientation="left">
                <Space>
                  <CalendarOutlined />
                  Ngữ cảnh học thuật
                </Space>
              </Divider>

              {/* Academic Context - Year, Semester, Level */}
              <Row gutter={16}>
                <Col xs={24} sm={8}>
                  <Form.Item
                    name="year"
                    label="Năm học"
                    rules={[{ required: true, message: 'Chọn năm học' }]}
                  >
                    <Select
                      placeholder="Năm học"
                      size="large"
                      onChange={(value) => handleContextChange('year', value)}
                    >
                      {years.map((year) => (
                        <Select.Option key={year} value={year}>
                          {year}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item
                    name="semester"
                    label="Học kỳ"
                    rules={[{ required: true, message: 'Chọn học kỳ' }]}
                  >
                    <Select
                      placeholder="Học kỳ"
                      size="large"
                      onChange={(value) => handleContextChange('semester', value)}
                    >
                      {Object.entries(SEMESTER_LABELS).map(([value, label]) => (
                        <Select.Option key={value} value={value}>
                          {label}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item
                    name="level"
                    label="Trình độ"
                    rules={[{ required: true, message: 'Chọn trình độ' }]}
                  >
                    <Select
                      placeholder="Trình độ"
                      size="large"
                      onChange={(value) => handleContextChange('level', value)}
                    >
                      {Object.entries(LEVEL_LABELS).map(([value, label]) => (
                        <Select.Option key={value} value={value}>
                          {label}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Hidden context_id */}
              <Form.Item name="context_id" hidden>
                <Input />
              </Form.Item>

              <Divider orientation="left">
                <Space>
                  <BankOutlined />
                  Phân loại
                </Space>
              </Divider>

              {/* School and Class */}
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="school_id"
                    label="Trường / Cơ sở"
                    rules={[{ required: true, message: 'Chọn trường' }]}
                  >
                    <Select
                      placeholder="Chọn trường..."
                      size="large"
                      showSearch
                      optionFilterProp="children"
                      onChange={handleSchoolChange}
                      filterOption={(input, option) =>
                        option.children.toLowerCase().includes(input.toLowerCase())
                      }
                    >
                      {metadata.schools.map((school) => (
                        <Select.Option key={school.id} value={school.id}>
                          {school.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="class_id"
                    label="Lớp học"
                    rules={[{ required: true, message: 'Chọn lớp học' }]}
                  >
                    <Select
                      placeholder="Chọn lớp..."
                      size="large"
                      showSearch
                      optionFilterProp="children"
                      disabled={filteredClasses.length === 0}
                      onChange={handleFormChange}
                      filterOption={(input, option) =>
                        option.children.toLowerCase().includes(input.toLowerCase())
                      }
                    >
                      {filteredClasses.map((cls) => (
                        <Select.Option key={cls.id} value={cls.id}>
                          {cls.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Subject */}
              <Form.Item
                name="subject_id"
                label={
                  <Space>
                    <BookOutlined />
                    Môn học
                  </Space>
                }
                rules={[{ required: true, message: 'Chọn môn học' }]}
              >
                <Select
                  placeholder="Chọn môn học..."
                  size="large"
                  showSearch
                  optionFilterProp="children"
                  onChange={handleFormChange}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {metadata.subjects.map((subject) => (
                    <Select.Option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Card>
          </Col>

          {/* Right Column - File Management */}
          <Col xs={24} lg={10}>
            <Card
              title={
                <Space>
                  <CloudUploadOutlined />
                  <span>Quản lý file</span>
                </Space>
              }
            >
              {/* Current File Display */}
              <div style={{ marginBottom: 24 }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>
                  File hiện tại
                </Text>
                <Card
                  size="small"
                  style={{
                    backgroundColor: '#fafafa',
                    borderRadius: 8,
                  }}
                >
                  <Space align="start" style={{ width: '100%' }}>
                    {getFileIcon(document.file_name, 40)}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Tooltip title={document.file_name}>
                        <Text
                          strong
                          ellipsis
                          style={{ display: 'block', maxWidth: '100%' }}
                        >
                          {document.file_name}
                        </Text>
                      </Tooltip>
                      <Text type="secondary">
                        {formatFileSize(document.file_size)}
                      </Text>
                    </div>
                    <Tooltip title="Tải về">
                      <Button
                        type="text"
                        icon={<DownloadOutlined />}
                        onClick={handleDownload}
                      />
                    </Tooltip>
                  </Space>
                </Card>
              </div>

              {/* Replace File Section */}
              {!showReplaceFile ? (
                <Button
                  icon={<SwapOutlined />}
                  onClick={() => setShowReplaceFile(true)}
                  block
                  size="large"
                >
                  Thay thế file
                </Button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                >
                  <div style={{ marginBottom: 12 }}>
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Text strong>Chọn file mới</Text>
                      <Button
                        type="text"
                        icon={<CloseOutlined />}
                        onClick={handleCancelReplace}
                        size="small"
                      >
                        Hủy
                      </Button>
                    </Space>
                  </div>

                  {newFile ? (
                    <Card
                      size="small"
                      style={{
                        backgroundColor: '#f6ffed',
                        borderColor: '#b7eb8f',
                        borderRadius: 8,
                      }}
                    >
                      <Space align="start" style={{ width: '100%' }}>
                        {getFileIcon(newFile.name, 40)}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Tooltip title={newFile.name}>
                            <Text
                              strong
                              ellipsis
                              style={{ display: 'block', maxWidth: '100%' }}
                            >
                              {newFile.name}
                            </Text>
                          </Tooltip>
                          <Text type="secondary">
                            {formatFileSize(newFile.size)}
                          </Text>
                          <Tag color="green" style={{ marginLeft: 8 }}>
                            Mới
                          </Tag>
                        </div>
                        <Tooltip title="Xóa">
                          <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={handleRemoveNewFile}
                          />
                        </Tooltip>
                      </Space>
                    </Card>
                  ) : (
                    <Dragger
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                      beforeUpload={handleBeforeUpload}
                      showUploadList={false}
                      style={{
                        background: '#fafafa',
                        borderRadius: 8,
                      }}
                    >
                      <p className="ant-upload-drag-icon">
                        <InboxOutlined />
                      </p>
                      <p className="ant-upload-text">
                        Kéo thả hoặc click để chọn file
                      </p>
                      <p className="ant-upload-hint">
                        PDF, Word, Excel, PowerPoint (tối đa 20MB)
                      </p>
                    </Dragger>
                  )}

                  {newFile && (
                    <Alert
                      message="File mới sẽ được thay thế khi bạn lưu thay đổi"
                      type="info"
                      showIcon
                      style={{ marginTop: 12 }}
                    />
                  )}
                </motion.div>
              )}

              {/* Upload Progress */}
              {saving && uploadProgress > 0 && (
                <div style={{ marginTop: 16 }}>
                  <Progress
                    percent={uploadProgress}
                    status="active"
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </div>
              )}

              {/* Document Info Summary */}
              <Divider />
              <Descriptions
                column={1}
                size="small"
                labelStyle={{ color: '#8c8c8c' }}
              >
                <Descriptions.Item label="Tạo lúc">
                  {new Date(document.created_at).toLocaleString('vi-VN')}
                </Descriptions.Item>
                <Descriptions.Item label="Cập nhật lần cuối">
                  {new Date(document.updated_at).toLocaleString('vi-VN')}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
        </Row>

        {/* Action Buttons - Fixed on Mobile */}
        <div
          style={{
            marginTop: 24,
            ...(isMobile && {
              position: 'fixed',
              bottom: 64, // Above bottom navigation
              left: 0,
              right: 0,
              padding: '12px 16px',
              background: 'white',
              borderTop: '1px solid #f0f0f0',
              boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
              zIndex: 100,
            }),
          }}
        >
          <Row gutter={16} justify={isMobile ? 'center' : 'end'}>
            <Col>
              <Button size="large" onClick={handleCancel} disabled={saving}>
                Hủy
              </Button>
            </Col>
            <Col>
              <Button
                type="primary"
                size="large"
                icon={<SaveOutlined />}
                htmlType="submit"
                loading={saving}
                disabled={!isDirty}
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </Col>
          </Row>
        </div>

        {/* Spacer for fixed button on mobile */}
        {isMobile && <div style={{ height: 80 }} />}
      </Form>
    </motion.div>
  );
}
