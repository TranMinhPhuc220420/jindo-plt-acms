import { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Upload,
  Button,
  message,
  Space,
  Typography,
  Drawer,
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import PropTypes from 'prop-types';
import metadataService from '../services/metadata';
import documentService from '../services/documents';
import useResponsive from '../hooks/useResponsive';

const { TextArea } = Input;
const { Dragger } = Upload;
const { Text } = Typography;

/**
 * DocumentUploadModal Component
 * Modal/Drawer form for uploading/editing documents with 6-axis metadata
 * Uses Drawer on mobile for better UX
 */
export default function DocumentUploadModal({
  visible,
  onClose,
  onSuccess,
  editingDocument = null,
}) {
  const { isMobile } = useResponsive();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState({
    schools: [],
    classes: [],
    subjects: [],
    academicContexts: [],
    documentTypes: [],
  });
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [fileList, setFileList] = useState([]);

  const isEditing = !!editingDocument;

  // Load metadata on mount
  useEffect(() => {
    loadMetadata();
  }, []);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (visible) {
      if (editingDocument) {
        // Pre-fill form for editing
        const schoolId = editingDocument.school_class?.school_id;
        setSelectedSchool(schoolId);
        
        form.setFieldsValue({
          title: editingDocument.title,
          type: editingDocument.type,
          description: editingDocument.description,
          subject_id: editingDocument.subject_id,
          class_id: editingDocument.class_id,
          context_id: editingDocument.context_id,
          school_id: schoolId,
        });
      } else {
        form.resetFields();
        setFileList([]);
        setSelectedSchool(null);
      }
    }
  }, [visible, editingDocument, form]);

  // Filter classes when school changes
  useEffect(() => {
    if (selectedSchool) {
      const filtered = metadata.classes.filter(
        (cls) => cls.school_id === selectedSchool
      );
      setFilteredClasses(filtered);
    } else {
      setFilteredClasses(metadata.classes);
    }
  }, [selectedSchool, metadata.classes]);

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
      setFilteredClasses(data.classes || []);
    } catch (error) {
      console.error('Failed to load metadata:', error);
      message.error('Không thể tải dữ liệu. Vui lòng thử lại.');
    }
  };

  const handleSchoolChange = (value) => {
    setSelectedSchool(value);
    // Clear class selection when school changes
    form.setFieldValue('class_id', null);
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('type', values.type);
      formData.append('subject_id', values.subject_id);
      formData.append('class_id', values.class_id);
      formData.append('context_id', values.context_id);
      
      if (values.description) {
        formData.append('description', values.description);
      }

      // Add file if present
      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append('file', fileList[0].originFileObj);
      } else if (!isEditing) {
        message.error('Vui lòng chọn file tài liệu!');
        return;
      }

      if (isEditing) {
        await documentService.updateDocument(editingDocument.id, formData);
        message.success('Cập nhật tài liệu thành công!');
      } else {
        await documentService.uploadDocument(formData);
        message.success('Tải lên tài liệu thành công!');
      }

      form.resetFields();
      setFileList([]);
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Submit error:', error);
      const errorMessage = error.response?.data?.message || 
                          'Có lỗi xảy ra. Vui lòng thử lại.';
      message.error(errorMessage);

      // Handle validation errors
      if (error.response?.data?.errors) {
        const fieldErrors = Object.entries(error.response.data.errors).map(
          ([field, messages]) => ({
            name: field,
            errors: messages,
          })
        );
        form.setFields(fieldErrors);
      }
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    maxCount: 1,
    fileList,
    beforeUpload: (file) => {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ];

      if (!allowedTypes.includes(file.type)) {
        message.error('File phải có định dạng: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX');
        return Upload.LIST_IGNORE;
      }

      // Validate file size (20MB)
      const isLt20M = file.size / 1024 / 1024 < 20;
      if (!isLt20M) {
        message.error('Dung lượng file tối đa là 20MB!');
        return Upload.LIST_IGNORE;
      }

      return false; // Prevent auto upload
    },
    onChange: ({ fileList: newFileList }) => {
      setFileList(newFileList);
    },
    onRemove: () => {
      setFileList([]);
    },
  };

  // Form content (shared between Modal and Drawer)
  const formContent = (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      requiredMark="optional"
    >
      {/* Title */}
      <Form.Item
        name="title"
        label="Tiêu đề"
        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
      >
        <Input placeholder="Nhập tiêu đề tài liệu" />
      </Form.Item>

      {/* Document Type */}
      <Form.Item
        name="type"
        label="Loại tài liệu"
        rules={[{ required: true, message: 'Vui lòng chọn loại tài liệu!' }]}
      >
        <Select
          placeholder="Chọn loại tài liệu"
          options={metadata.documentTypes.map((type) => ({
            value: type.value,
            label: type.label,
          }))}
        />
      </Form.Item>

      {/* 6-Axis Metadata */}
      <div style={{ 
        background: '#fafafa', 
        padding: '16px', 
        borderRadius: '8px',
        marginBottom: '16px',
      }}>
        <Text strong style={{ marginBottom: 12, display: 'block' }}>
          Thông tin phân loại (6 trục)
        </Text>

        {/* School (for filtering classes) */}
        <Form.Item
          name="school_id"
          label="Trường"
          rules={[{ required: true, message: 'Vui lòng chọn trường!' }]}
        >
          <Select
            placeholder="Chọn trường"
            showSearch
            optionFilterProp="children"
            onChange={handleSchoolChange}
            options={metadata.schools.map((school) => ({
              value: school.id,
              label: school.name,
            }))}
          />
        </Form.Item>

        {/* Class */}
        <Form.Item
          name="class_id"
          label="Lớp"
          rules={[{ required: true, message: 'Vui lòng chọn lớp!' }]}
        >
          <Select
            placeholder="Chọn lớp"
            showSearch
            optionFilterProp="children"
            disabled={!selectedSchool}
            options={filteredClasses.map((cls) => ({
              value: cls.id,
              label: cls.name,
            }))}
          />
        </Form.Item>

        {/* Subject */}
        <Form.Item
          name="subject_id"
          label="Môn học"
          rules={[{ required: true, message: 'Vui lòng chọn môn học!' }]}
        >
          <Select
            placeholder="Chọn môn học"
            showSearch
            optionFilterProp="children"
            options={metadata.subjects.map((subject) => ({
              value: subject.id,
              label: `${subject.code} - ${subject.name}`,
            }))}
          />
        </Form.Item>

        {/* Academic Context */}
        <Form.Item
          name="context_id"
          label="Học kỳ / Năm học"
          rules={[{ required: true, message: 'Vui lòng chọn học kỳ!' }]}
        >
          <Select
            placeholder="Chọn học kỳ"
            showSearch
            optionFilterProp="children"
            options={metadata.academicContexts.map((ctx) => ({
              value: ctx.id,
              label: ctx.display_name,
            }))}
          />
        </Form.Item>
      </div>

      {/* Description */}
      <Form.Item
        name="description"
        label="Mô tả"
      >
        <TextArea
          placeholder="Mô tả ngắn về tài liệu (không bắt buộc)"
          rows={3}
          maxLength={1000}
          showCount
        />
      </Form.Item>

      {/* File Upload */}
      <Form.Item
        label="File tài liệu"
        required={!isEditing}
      >
        <Dragger {...uploadProps}>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">
            {isMobile ? 'Chạm để chọn file' : 'Kéo thả file vào đây hoặc click để chọn file'}
          </p>
          <p className="ant-upload-hint">
            Hỗ trợ: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX (tối đa 20MB)
          </p>
        </Dragger>
        {isEditing && !fileList.length && (
          <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
            File hiện tại: {editingDocument?.file_name}
          </Text>
        )}
      </Form.Item>

      {/* Submit Buttons */}
      <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
        <Space>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {isEditing ? 'Cập nhật' : 'Tải lên'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );

  // Mobile: Use Drawer for full-screen experience
  if (isMobile) {
    return (
      <Drawer
        title={isEditing ? 'Chỉnh sửa tài liệu' : 'Tải lên tài liệu mới'}
        placement="bottom"
        onClose={onClose}
        open={visible}
        destroyOnClose
      >
        {formContent}
      </Drawer>
    );
  }

  // Desktop: Use Modal
  return (
    <Modal
      title={isEditing ? 'Chỉnh sửa tài liệu' : 'Tải lên tài liệu mới'}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
      destroyOnHidden
    >
      {formContent}
    </Modal>
  );
}

DocumentUploadModal.propTypes = {
  visible: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  editingDocument: PropTypes.object,
};
