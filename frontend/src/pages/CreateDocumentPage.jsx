import { useState, useEffect, useCallback } from 'react';
import {
  Steps,
  Card,
  Button,
  Form,
  Select,
  Upload,
  Typography,
  Space,
  Row,
  Col,
  Divider,
  Result,
  message,
  Tag,
  Spin,
  Progress,
  Tooltip,
} from 'antd';
import {
  CalendarOutlined,
  BookOutlined,
  CloudUploadOutlined,
  CheckCircleOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  InboxOutlined,
  FileTextOutlined,
  PlusOutlined,
  EyeOutlined,
  DeleteOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileUnknownOutlined,
  BankOutlined,
  TeamOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import metadataService from '../services/metadata';
import documentService from '../services/documents';
import { useResponsive } from '../hooks';

const { Title, Text, Paragraph } = Typography;
const { Dragger } = Upload;

// Constants
const LOCAL_STORAGE_KEY = 'plt_acms_create_document_draft';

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

// Allowed file types
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'];

/**
 * Get file icon based on file extension
 */
const getFileIcon = (fileName) => {
  if (!fileName) return <FileUnknownOutlined />;
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf':
      return <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: 48 }} />;
    case 'doc':
    case 'docx':
      return <FileWordOutlined style={{ color: '#1890ff', fontSize: 48 }} />;
    case 'xls':
    case 'xlsx':
      return <FileExcelOutlined style={{ color: '#52c41a', fontSize: 48 }} />;
    case 'ppt':
    case 'pptx':
      return <FilePptOutlined style={{ color: '#fa8c16', fontSize: 48 }} />;
    default:
      return <FileUnknownOutlined style={{ fontSize: 48 }} />;
  }
};

/**
 * Format file size to human readable string
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate file before upload
 */
const validateFile = (file) => {
  // Check file type
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Định dạng file không được hỗ trợ. Chỉ chấp nhận: ${ALLOWED_EXTENSIONS.join(', ')}`,
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File quá lớn. Kích thước tối đa: ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }

  return { valid: true };
};

/**
 * Step 1: Academic Context Selection
 * Visual grid for Year, Semester, Level, and Document Type
 */
function ContextStep({ formData, onChange, academicContexts, documentTypes }) {
  // Group contexts by year for easier selection
  const years = [...new Set(academicContexts.map((ctx) => ctx.year))].sort().reverse();
  const semesters = ['1', '2', '3']; // Use strings to match API data
  const levels = ['Bachelor', 'Associate'];

  const handleSelect = (field, value) => {
    const newData = { ...formData, [field]: value };
    
    // When year, semester, or level changes, find matching context
    if (field === 'year' || field === 'semester' || field === 'level') {
      const context = academicContexts.find(
        (ctx) =>
          ctx.year === (field === 'year' ? value : newData.year) &&
          String(ctx.semester) === String(field === 'semester' ? value : newData.semester) &&
          ctx.level === (field === 'level' ? value : newData.level)
      );
      newData.context_id = context?.id || null;
    }
    
    onChange(newData);
  };

  return (
    <div className="context-step" style={{ padding: '8px 0' }}>
      {/* Year Selection */}
      <div style={{ marginBottom: 32 }}>
        <Title level={5} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CalendarOutlined />
          Năm học
        </Title>
        <Row gutter={[16, 16]}>
          {years.map((year) => (
            <Col xs={12} sm={8} md={6} lg={4} key={year}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Card
                  hoverable
                  onClick={() => handleSelect('year', year)}
                  size="small"
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    borderWidth: formData.year === year ? 2 : 1,
                    borderColor: formData.year === year ? '#1890ff' : '#d9d9d9',
                    backgroundColor: formData.year === year ? '#e6f7ff' : '#fff',
                    borderRadius: 8,
                    transition: 'all 0.2s ease',
                  }}
                  styles={{ body: { padding: '16px 12px' } }}
                >
                  <Text strong={formData.year === year}>{year}</Text>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Semester Selection */}
      <div style={{ marginBottom: 32 }}>
        <Title level={5} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOutlined />
          Học kỳ
        </Title>
        <Row gutter={[16, 16]}>
          {semesters.map((sem) => (
            <Col xs={8} sm={8} md={6} lg={4} key={sem}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Card
                  hoverable
                  onClick={() => handleSelect('semester', sem)}
                  size="small"
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    borderWidth: String(formData.semester) === String(sem) ? 2 : 1,
                    borderColor: String(formData.semester) === String(sem) ? '#1890ff' : '#d9d9d9',
                    backgroundColor: String(formData.semester) === String(sem) ? '#e6f7ff' : '#fff',
                    borderRadius: 8,
                    transition: 'all 0.2s ease',
                  }}
                  styles={{ body: { padding: '16px 12px' } }}
                >
                  <Text strong={String(formData.semester) === String(sem)}>
                    {SEMESTER_LABELS[sem]}
                  </Text>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Education Level Selection */}
      <div style={{ marginBottom: 32 }}>
        <Title level={5} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ReadOutlined />
          Trình độ đào tạo
        </Title>
        <Row gutter={[16, 16]}>
          {levels.map((level) => (
            <Col xs={12} sm={8} md={6} lg={4} key={level}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Card
                  hoverable
                  onClick={() => handleSelect('level', level)}
                  size="small"
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    borderWidth: formData.level === level ? 2 : 1,
                    borderColor: formData.level === level ? '#1890ff' : '#d9d9d9',
                    backgroundColor: formData.level === level ? '#e6f7ff' : '#fff',
                    borderRadius: 8,
                    transition: 'all 0.2s ease',
                  }}
                  styles={{ body: { padding: '16px 12px' } }}
                >
                  <Text strong={formData.level === level}>
                    {LEVEL_LABELS[level]}
                  </Text>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Document Type Selection */}
      <div style={{ marginBottom: 32 }}>
        <Title level={5} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileTextOutlined />
          Loại tài liệu
        </Title>
        <Row gutter={[16, 16]}>
          {documentTypes.map((type) => (
            <Col xs={12} sm={6} md={6} lg={4} key={type.value}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Card
                  hoverable
                  onClick={() => handleSelect('type', type.value)}
                  size="small"
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    borderWidth: formData.type === type.value ? 2 : 1,
                    borderColor: formData.type === type.value ? '#1890ff' : '#d9d9d9',
                    backgroundColor: formData.type === type.value ? '#e6f7ff' : '#fff',
                    borderRadius: 8,
                    transition: 'all 0.2s ease',
                  }}
                  styles={{ body: { padding: '16px 12px' } }}
                >
                  <Tag 
                    color={DOCUMENT_TYPE_COLORS[type.value] || 'default'}
                    style={{ margin: 0, fontSize: 13 }}
                  >
                    {type.label}
                  </Tag>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Context Status */}
      {formData.context_id ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 24 }}
        >
          <Card 
            style={{ 
              backgroundColor: '#f6ffed', 
              borderColor: '#b7eb8f',
              borderRadius: 8
            }}
          >
            <Space>
              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 18 }} />
              <Text>
                Đã chọn: <Text strong>{formData.year}</Text> - {SEMESTER_LABELS[formData.semester]} - {LEVEL_LABELS[formData.level]}
              </Text>
            </Space>
          </Card>
        </motion.div>
      ) : formData.year && formData.semester && formData.level ? (
        <Card 
          style={{ 
            backgroundColor: '#fffbe6', 
            borderColor: '#ffe58f',
            borderRadius: 8,
            marginTop: 24
          }}
        >
          <Text type="warning">
            Không tìm thấy ngữ cảnh học thuật phù hợp. Vui lòng chọn lại hoặc tạo mới trong phần Quản lý danh mục.
          </Text>
        </Card>
      ) : null}
    </div>
  );
}

ContextStep.propTypes = {
  formData: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  academicContexts: PropTypes.array.isRequired,
  documentTypes: PropTypes.array.isRequired,
};

/**
 * Step 2: School, Class, Subject Selection
 * Cascading selects with visual grouping
 */
function MappingStep({ formData, onChange, schools, classes, subjects }) {
  const [filteredClasses, setFilteredClasses] = useState([]);

  useEffect(() => {
    if (formData.school_id) {
      setFilteredClasses(classes.filter((cls) => cls.school_id === formData.school_id));
    } else {
      setFilteredClasses(classes);
    }
  }, [formData.school_id, classes]);

  const handleSchoolChange = (value) => {
    onChange({ ...formData, school_id: value, class_id: null });
  };

  return (
    <div className="mapping-step" style={{ padding: '8px 0' }}>
      <Row gutter={[24, 24]}>
        {/* School Selection */}
        <Col xs={24} md={12}>
          <Card 
            style={{ 
              height: '100%',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            <div style={{ marginBottom: 16 }}>
              <Space>
                <BankOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                <Title level={5} style={{ margin: 0 }}>Trường / Cơ sở đào tạo</Title>
              </Space>
            </div>
            <Select
              value={formData.school_id}
              onChange={handleSchoolChange}
              placeholder="Chọn trường..."
              style={{ width: '100%' }}
              size="large"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {schools.map((school) => (
                <Select.Option key={school.id} value={school.id}>
                  {school.name}
                </Select.Option>
              ))}
            </Select>
            {formData.school_id && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ marginTop: 12 }}
              >
                <Text type="secondary">
                  {schools.find((s) => s.id === formData.school_id)?.address}
                </Text>
              </motion.div>
            )}
          </Card>
        </Col>

        {/* Class Selection */}
        <Col xs={24} md={12}>
          <Card 
            style={{ 
              height: '100%',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            <div style={{ marginBottom: 16 }}>
              <Space>
                <TeamOutlined style={{ fontSize: 20, color: '#52c41a' }} />
                <Title level={5} style={{ margin: 0 }}>Lớp học</Title>
              </Space>
            </div>
            <Select
              value={formData.class_id}
              onChange={(value) => onChange({ ...formData, class_id: value })}
              placeholder={formData.school_id ? 'Chọn lớp...' : 'Chọn trường trước'}
              style={{ width: '100%' }}
              size="large"
              disabled={!formData.school_id}
              showSearch
              optionFilterProp="children"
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
            {filteredClasses.length === 0 && formData.school_id && (
              <Text type="secondary" style={{ marginTop: 12, display: 'block' }}>
                Không có lớp nào thuộc trường này.
              </Text>
            )}
          </Card>
        </Col>

        {/* Subject Selection */}
        <Col xs={24}>
          <Card 
            style={{ 
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            <div style={{ marginBottom: 16 }}>
              <Space>
                <BookOutlined style={{ fontSize: 20, color: '#722ed1' }} />
                <Title level={5} style={{ margin: 0 }}>Môn học</Title>
              </Space>
            </div>
            <Select
              value={formData.subject_id}
              onChange={(value) => onChange({ ...formData, subject_id: value })}
              placeholder="Chọn môn học..."
              style={{ width: '100%' }}
              size="large"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {subjects.map((subject) => (
                <Select.Option key={subject.id} value={subject.id}>
                  {subject.name} ({subject.code})
                </Select.Option>
              ))}
            </Select>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

MappingStep.propTypes = {
  formData: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  schools: PropTypes.array.isRequired,
  classes: PropTypes.array.isRequired,
  subjects: PropTypes.array.isRequired,
};

/**
 * Step 3: File Upload and Summary Review
 */
function UploadStep({ formData, onChange, file, onFileChange, metadata, uploading, uploadProgress }) {
  const { isMobile } = useResponsive();

  const handleBeforeUpload = (uploadFile) => {
    const validation = validateFile(uploadFile);
    if (!validation.valid) {
      message.error(validation.error);
      return Upload.LIST_IGNORE;
    }
    onFileChange(uploadFile);
    return false; // Prevent auto upload
  };

  const handleRemoveFile = () => {
    onFileChange(null);
  };

  // Get display names for summary
  const getContextDisplay = () => {
    const context = metadata.academicContexts.find((c) => c.id === formData.context_id);
    if (!context) return 'Chưa chọn';
    return `${context.year} - ${SEMESTER_LABELS[context.semester]} - ${LEVEL_LABELS[context.level]}`;
  };

  const getSchoolDisplay = () => {
    const school = metadata.schools.find((s) => s.id === formData.school_id);
    return school?.name || 'Chưa chọn';
  };

  const getClassDisplay = () => {
    const cls = metadata.classes.find((c) => c.id === formData.class_id);
    return cls?.name || 'Chưa chọn';
  };

  const getSubjectDisplay = () => {
    const subject = metadata.subjects.find((s) => s.id === formData.subject_id);
    return subject ? `${subject.name} (${subject.code})` : 'Chưa chọn';
  };

  const getTypeDisplay = () => {
    return DOCUMENT_TYPE_LABELS[formData.type] || 'Chưa chọn';
  };

  return (
    <div className="upload-step" style={{ padding: '8px 0' }}>
      <Row gutter={[24, 24]}>
        {/* File Upload Zone */}
        <Col xs={24} lg={14}>
          <Card 
            title={
              <Space>
                <CloudUploadOutlined style={{ color: '#1890ff' }} />
                <span>Tải lên tài liệu</span>
              </Space>
            }
            style={{ 
              height: '100%',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            {!file ? (
              <Dragger
                name="file"
                multiple={false}
                beforeUpload={handleBeforeUpload}
                showUploadList={false}
                accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
                disabled={uploading}
                style={{ 
                  padding: isMobile ? '24px 16px' : '32px 24px',
                  borderRadius: 8,
                  background: '#fafafa'
                }}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                </p>
                <p className="ant-upload-text" style={{ fontSize: 16, marginBottom: 8 }}>
                  Nhấp hoặc kéo thả file vào đây
                </p>
                <p className="ant-upload-hint" style={{ color: '#8c8c8c' }}>
                  Hỗ trợ: PDF, Word, Excel, PowerPoint. Kích thước tối đa: 20MB
                </p>
              </Dragger>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card 
                  style={{ 
                    background: '#f5f5f5', 
                    borderRadius: 8,
                    border: '1px solid #d9d9d9'
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12
                  }}>
                    <Space size="large">
                      {getFileIcon(file.name)}
                      <div>
                        <Text strong style={{ display: 'block', wordBreak: 'break-all' }}>
                          {file.name}
                        </Text>
                        <Text type="secondary">{formatFileSize(file.size)}</Text>
                      </div>
                    </Space>
                    <Tooltip title="Xóa file">
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={handleRemoveFile}
                        disabled={uploading}
                      />
                    </Tooltip>
                  </div>
                  {uploading && (
                    <Progress percent={uploadProgress} status="active" style={{ marginTop: 16 }} />
                  )}
                </Card>
              </motion.div>
            )}

            {/* Title Input */}
            <div style={{ marginTop: 24 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>
                Tiêu đề tài liệu <span style={{ color: '#ff4d4f' }}>*</span>
              </Text>
              <input
                type="text"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: 6,
                  fontSize: 14,
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                placeholder="Nhập tiêu đề cho tài liệu..."
                value={formData.title || ''}
                onChange={(e) => onChange({ ...formData, title: e.target.value })}
                disabled={uploading}
                onFocus={(e) => e.target.style.borderColor = '#1890ff'}
                onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
              />
            </div>

            {/* Description Input */}
            <div style={{ marginTop: 20 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Mô tả (tùy chọn)</Text>
              <textarea
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: 6,
                  fontSize: 14,
                  outline: 'none',
                  resize: 'vertical',
                  minHeight: 80,
                  transition: 'border-color 0.2s',
                }}
                placeholder="Mô tả thêm về tài liệu..."
                rows={3}
                value={formData.description || ''}
                onChange={(e) => onChange({ ...formData, description: e.target.value })}
                disabled={uploading}
                onFocus={(e) => e.target.style.borderColor = '#1890ff'}
                onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
              />
            </div>
          </Card>
        </Col>

        {/* Summary Panel */}
        <Col xs={24} lg={10}>
          <Card 
            title={
              <Space>
                <CheckCircleOutlined style={{ color: '#52c41a' }} />
                <span>Tóm tắt thông tin</span>
              </Space>
            }
            style={{ 
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              position: isMobile ? 'relative' : 'sticky',
              top: isMobile ? 0 : 16
            }}
          >
            <div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Ngữ cảnh học thuật</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%' }}>{getContextDisplay()}</Text>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Loại tài liệu</Text>
                <Tag color={DOCUMENT_TYPE_COLORS[formData.type]}>
                  {getTypeDisplay()}
                </Tag>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Trường</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%' }}>{getSchoolDisplay()}</Text>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Lớp</Text>
                <Text strong>{getClassDisplay()}</Text>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Môn học</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%' }}>{getSubjectDisplay()}</Text>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0', 
                borderBottom: '1px solid #f0f0f0' 
              }}>
                <Text type="secondary">Tiêu đề</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%' }}>
                  {formData.title || <span style={{ color: '#faad14' }}>Chưa nhập</span>}
                </Text>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px 0'
              }}>
                <Text type="secondary">File</Text>
                <Text strong style={{ textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>
                  {file?.name || <span style={{ color: '#faad14' }}>Chưa chọn</span>}
                </Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

UploadStep.propTypes = {
  formData: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  file: PropTypes.object,
  onFileChange: PropTypes.func.isRequired,
  metadata: PropTypes.object.isRequired,
  uploading: PropTypes.bool,
  uploadProgress: PropTypes.number,
};

/**
 * Success Result Component
 */
function UploadSuccessResult({ onViewDocuments, onUploadAnother }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{ paddingTop: 48, paddingBottom: 48 }}
    >
      <Result
        status="success"
        title="Tải lên thành công!"
        subTitle="Tài liệu của bạn đã được lưu vào hệ thống."
        extra={[
          <Button 
            type="primary" 
            key="view" 
            onClick={onViewDocuments} 
            icon={<EyeOutlined />}
            size="large"
            style={{ minWidth: 180 }}
          >
            Xem danh sách tài liệu
          </Button>,
          <Button 
            key="another" 
            onClick={onUploadAnother} 
            icon={<PlusOutlined />}
            size="large"
            style={{ minWidth: 180 }}
          >
            Tải lên tài liệu khác
          </Button>,
        ]}
      />
    </motion.div>
  );
}

UploadSuccessResult.propTypes = {
  onViewDocuments: PropTypes.func.isRequired,
  onUploadAnother: PropTypes.func.isRequired,
};

/**
 * Main CreateDocumentPage Component
 */
export default function CreateDocumentPage() {
  const navigate = useNavigate();
  const { isMobile, isDesktop } = useResponsive();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [direction, setDirection] = useState(0); // -1: back, 1: forward
  
  const [metadata, setMetadata] = useState({
    schools: [],
    classes: [],
    subjects: [],
    academicContexts: [],
    documentTypes: [],
  });

  const [formData, setFormData] = useState({
    year: null,
    semester: null,
    level: null,
    context_id: null,
    type: null,
    school_id: null,
    class_id: null,
    subject_id: null,
    title: '',
    description: '',
  });

  const [file, setFile] = useState(null);

  // Load metadata on mount
  useEffect(() => {
    loadMetadata();
    loadDraft();
  }, []);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (!loading && !uploadSuccess) {
      const draft = { formData, currentStep };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(draft));
    }
  }, [formData, currentStep, loading, uploadSuccess]);

  const loadMetadata = async () => {
    try {
      const data = await metadataService.getAll();
      setMetadata({
        schools: data.schools || [],
        classes: data.classes || [],
        subjects: data.subjects || [],
        academicContexts: data.academic_contexts || [],
        documentTypes: data.document_types || [],
      });
    } catch (error) {
      console.error('Failed to load metadata:', error);
      message.error('Không thể tải dữ liệu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const loadDraft = () => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.formData) {
          setFormData(draft.formData);
        }
        if (typeof draft.currentStep === 'number') {
          setCurrentStep(draft.currentStep);
        }
      }
    } catch (e) {
      console.error('Failed to load draft:', e);
    }
  };

  const clearDraft = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  // Step validation
  const validateStep = (step) => {
    switch (step) {
      case 0:
        return formData.context_id && formData.type;
      case 1:
        return formData.school_id && formData.class_id && formData.subject_id;
      case 2:
        return file && formData.title?.trim();
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      const messages = {
        0: 'Vui lòng chọn đầy đủ năm học, học kỳ, trình độ và loại tài liệu.',
        1: 'Vui lòng chọn trường, lớp và môn học.',
        2: 'Vui lòng chọn file và nhập tiêu đề tài liệu.',
      };
      message.warning(messages[currentStep]);
      return;
    }
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, 2));
  };

  const handleBack = () => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) {
      message.warning('Vui lòng chọn file và nhập tiêu đề tài liệu.');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('type', formData.type);
      submitData.append('subject_id', formData.subject_id);
      submitData.append('class_id', formData.class_id);
      submitData.append('context_id', formData.context_id);
      if (formData.description) {
        submitData.append('description', formData.description);
      }
      submitData.append('file', file);

      await documentService.uploadDocument(submitData, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percent);
      });

      clearDraft();
      setUploadSuccess(true);
      message.success('Tải lên tài liệu thành công!');
    } catch (error) {
      console.error('Upload failed:', error);
      message.error(error.response?.data?.message || 'Tải lên thất bại. Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  const handleViewDocuments = () => {
    navigate('/documents');
  };

  const handleUploadAnother = () => {
    setFormData({
      year: null,
      semester: null,
      level: null,
      context_id: null,
      type: null,
      school_id: null,
      class_id: null,
      subject_id: null,
      title: '',
      description: '',
    });
    setFile(null);
    setCurrentStep(0);
    setUploadSuccess(false);
    setUploadProgress(0);
  };

  // Animation variants
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir) => ({
      x: dir > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  const steps = [
    {
      title: isMobile ? '' : 'Ngữ cảnh',
      description: isMobile ? '' : 'Năm học & Loại',
      icon: <CalendarOutlined />,
    },
    {
      title: isMobile ? '' : 'Phân loại',
      description: isMobile ? '' : 'Trường & Môn học',
      icon: <BookOutlined />,
    },
    {
      title: isMobile ? '' : 'Tải lên',
      description: isMobile ? '' : 'File & Xác nhận',
      icon: <CloudUploadOutlined />,
    },
  ];

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh' 
      }}>
        <Spin size="large" tip="Đang tải..." />
      </div>
    );
  }

  if (uploadSuccess) {
    return (
      <div 
        style={{
          maxWidth: isMobile ? '100%' : '56rem',
          margin: isMobile ? 0 : '0 auto',
          padding: isMobile ? '24px 16px' : '32px 24px',
        }}
      >
        <UploadSuccessResult
          onViewDocuments={handleViewDocuments}
          onUploadAnother={handleUploadAnother}
        />
      </div>
    );
  }

  return (
    <div 
      style={{
        // maxWidth: isMobile ? '100%' : '64rem',
        margin: isMobile ? 0 : '0 auto',
        padding: isMobile ? '0 0 140px 0' : '0px 10px',
        minHeight: '100vh',
      }}
    >
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ marginBottom: 16 }}
        >
          Quay lại
        </Button>
        <Title level={isMobile ? 4 : 3} style={{ marginBottom: 8 }}>
          Tải lên tài liệu mới
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Hoàn thành 3 bước để tải lên tài liệu vào hệ thống.
        </Paragraph>
      </div>

      {/* Steps Progress */}
      <Card style={{ marginBottom: 24 }}>
        <Steps
          current={currentStep}
          items={steps}
          size={isMobile ? 'small' : 'default'}
          responsive={false}
        />
      </Card>

      {/* Step Content with Animation */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentStep}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {currentStep === 0 && (
            <Card>
              <ContextStep
                formData={formData}
                onChange={setFormData}
                academicContexts={metadata.academicContexts}
                documentTypes={metadata.documentTypes}
              />
            </Card>
          )}

          {currentStep === 1 && (
            <MappingStep
              formData={formData}
              onChange={setFormData}
              schools={metadata.schools}
              classes={metadata.classes}
              subjects={metadata.subjects}
            />
          )}

          {currentStep === 2 && (
            <UploadStep
              formData={formData}
              onChange={setFormData}
              file={file}
              onFileChange={setFile}
              metadata={metadata}
              uploading={uploading}
              uploadProgress={uploadProgress}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons - Fixed on Mobile above Bottom Nav */}
      <div
        style={isMobile ? {
          position: 'fixed',
          bottom: 70, // Đặt phía trên Bottom Navigation Bar (thường ~60px)
          left: 0,
          right: 0,
          padding: '16px 20px',
          background: 'linear-gradient(to top, #ffffff 90%, rgba(255,255,255,0.9))',
          borderTop: '1px solid #f0f0f0',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.08)',
          zIndex: 100,
        } : {
          marginTop: 24,
        }}
      >
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: isMobile ? 'space-between' : 'flex-end',
            gap: isMobile ? 12 : 12,
            maxWidth: isMobile ? '100%' : '64rem',
            margin: '0 auto',
          }}
        >
          {currentStep > 0 ? (
            <Button
              size="large"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              disabled={uploading}
              style={isMobile ? { 
                flex: 1,
                height: 48,
                borderRadius: 8,
              } : {}}
            >
              Quay lại
            </Button>
          ) : (
            <div style={{ flex: isMobile ? 1 : 'none' }} />
          )}
          
          {currentStep < 2 ? (
            <Button
              type="primary"
              size="large"
              onClick={handleNext}
              style={isMobile ? { 
                flex: 2,
                height: 48,
                borderRadius: 8,
                fontWeight: 600,
              } : {}}
            >
              Tiếp theo <ArrowRightOutlined />
            </Button>
          ) : (
            <Button
              type="primary"
              size="large"
              onClick={handleSubmit}
              loading={uploading}
              icon={<CloudUploadOutlined />}
              style={isMobile ? { 
                flex: 2,
                height: 48,
                borderRadius: 8,
                fontWeight: 600,
              } : {}}
            >
              {uploading ? 'Đang tải lên...' : 'Tải lên'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
