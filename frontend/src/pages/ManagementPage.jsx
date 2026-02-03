import { useState, useEffect } from 'react';
import {
  Typography,
  Tabs,
  Card,
  Modal,
  Form,
  Input,
  Select,
  Button,
  Space,
  Tag,
  message,
  Drawer,
} from 'antd';
import {
  BankOutlined,
  TeamOutlined,
  BookOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import useResponsive from '../hooks/useResponsive';
import CrudTable from '../components/CrudTable';
import schoolService from '../services/schools';
import classService from '../services/classes';
import subjectService from '../services/subjects';
import academicContextService from '../services/academicContexts';

const { Title } = Typography;
const { TextArea } = Input;

// Level labels in Vietnamese
const LEVEL_LABELS = {
  Associate: 'Cao đẳng',
  Bachelor: 'Đại học',
};

/**
 * ManagementPage Component
 * Admin page for managing master data (Schools, Classes, Subjects, Academic Contexts)
 */
export default function ManagementPage() {
  const { isMobile } = useResponsive();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab from URL or default
  const activeTab = searchParams.get('tab') || 'schools';

  // Modal/Drawer state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Schools dropdown for classes
  const [schoolsDropdown, setSchoolsDropdown] = useState([]);
  
  // Table refresh triggers
  const [refreshKey, setRefreshKey] = useState(0);

  // Load schools for dropdown
  useEffect(() => {
    const loadSchools = async () => {
      try {
        const response = await schoolService.getAllSchools();
        setSchoolsDropdown(response.data);
      } catch (error) {
        console.error('Failed to load schools:', error);
      }
    };
    loadSchools();
  }, [refreshKey]);

  // Handle tab change
  const handleTabChange = (key) => {
    setSearchParams({ tab: key });
  };

  // =============================================
  // SCHOOLS TAB
  // =============================================
  const schoolColumns = [
    {
      title: 'Tên trường',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: 'Số lớp',
      dataIndex: 'classes_count',
      key: 'classes_count',
      width: 100,
      render: (count) => <Tag color="blue">{count || 0}</Tag>,
    },
  ];

  const handleSchoolAdd = () => {
    setEditingRecord(null);
    setModalTitle('Thêm trường mới');
    form.resetFields();
    setModalVisible(true);
  };

  const handleSchoolEdit = (record) => {
    setEditingRecord(record);
    setModalTitle('Chỉnh sửa trường');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSchoolSubmit = async (values) => {
    try {
      setSubmitting(true);
      if (editingRecord) {
        await schoolService.updateSchool(editingRecord.id, values);
        message.success('Cập nhật trường thành công!');
      } else {
        await schoolService.createSchool(values);
        message.success('Thêm trường thành công!');
      }
      setModalVisible(false);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra';
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // =============================================
  // CLASSES TAB
  // =============================================
  const classColumns = [
    {
      title: 'Tên lớp',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Trường',
      key: 'school',
      render: (_, record) => record.school?.name,
      sorter: true,
    },
    {
      title: 'Số tài liệu',
      dataIndex: 'documents_count',
      key: 'documents_count',
      width: 120,
      render: (count) => <Tag color="green">{count || 0}</Tag>,
    },
  ];

  const handleClassAdd = () => {
    setEditingRecord(null);
    setModalTitle('Thêm lớp mới');
    form.resetFields();
    setModalVisible(true);
  };

  const handleClassEdit = (record) => {
    setEditingRecord(record);
    setModalTitle('Chỉnh sửa lớp');
    form.setFieldsValue({
      name: record.name,
      school_id: record.school_id,
    });
    setModalVisible(true);
  };

  const handleClassSubmit = async (values) => {
    try {
      setSubmitting(true);
      if (editingRecord) {
        await classService.updateClass(editingRecord.id, values);
        message.success('Cập nhật lớp thành công!');
      } else {
        await classService.createClass(values);
        message.success('Thêm lớp thành công!');
      }
      setModalVisible(false);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra';
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // =============================================
  // SUBJECTS TAB
  // =============================================
  const subjectColumns = [
    {
      title: 'Mã môn',
      dataIndex: 'code',
      key: 'code',
      width: 120,
      sorter: true,
      render: (code) => <Tag color="purple">{code}</Tag>,
    },
    {
      title: 'Tên môn học',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Số tài liệu',
      dataIndex: 'documents_count',
      key: 'documents_count',
      width: 120,
      render: (count) => <Tag color="orange">{count || 0}</Tag>,
    },
  ];

  const handleSubjectAdd = () => {
    setEditingRecord(null);
    setModalTitle('Thêm môn học mới');
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubjectEdit = (record) => {
    setEditingRecord(record);
    setModalTitle('Chỉnh sửa môn học');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubjectSubmit = async (values) => {
    try {
      setSubmitting(true);
      if (editingRecord) {
        await subjectService.updateSubject(editingRecord.id, values);
        message.success('Cập nhật môn học thành công!');
      } else {
        await subjectService.createSubject(values);
        message.success('Thêm môn học thành công!');
      }
      setModalVisible(false);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra';
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // =============================================
  // ACADEMIC CONTEXTS TAB
  // =============================================
  const contextColumns = [
    {
      title: 'Năm học',
      dataIndex: 'year',
      key: 'year',
      width: 130,
      sorter: true,
    },
    {
      title: 'Học kỳ',
      dataIndex: 'semester',
      key: 'semester',
      width: 100,
      render: (semester) => <Tag color="blue">HK{semester}</Tag>,
    },
    {
      title: 'Trình độ',
      dataIndex: 'level',
      key: 'level',
      width: 120,
      render: (level) => (
        <Tag color={level === 'Bachelor' ? 'gold' : 'cyan'}>
          {LEVEL_LABELS[level] || level}
        </Tag>
      ),
    },
    {
      title: 'Số tài liệu',
      dataIndex: 'documents_count',
      key: 'documents_count',
      width: 120,
      render: (count) => <Tag color="green">{count || 0}</Tag>,
    },
  ];

  const handleContextAdd = () => {
    setEditingRecord(null);
    setModalTitle('Thêm bối cảnh học thuật');
    form.resetFields();
    setModalVisible(true);
  };

  const handleContextEdit = (record) => {
    setEditingRecord(record);
    setModalTitle('Chỉnh sửa bối cảnh học thuật');
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleContextSubmit = async (values) => {
    try {
      setSubmitting(true);
      if (editingRecord) {
        await academicContextService.updateContext(editingRecord.id, values);
        message.success('Cập nhật thành công!');
      } else {
        await academicContextService.createContext(values);
        message.success('Thêm thành công!');
      }
      setModalVisible(false);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra';
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // =============================================
  // Modal Form Submit Handler
  // =============================================
  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      switch (activeTab) {
        case 'schools':
          await handleSchoolSubmit(values);
          break;
        case 'classes':
          await handleClassSubmit(values);
          break;
        case 'subjects':
          await handleSubjectSubmit(values);
          break;
        case 'contexts':
          await handleContextSubmit(values);
          break;
        default:
          break;
      }
    } catch (error) {
      // Validation error, handled by form
    }
  };

  // =============================================
  // Modal Form Content
  // =============================================
  const renderModalForm = () => {
    switch (activeTab) {
      case 'schools':
        return (
          <>
            <Form.Item
              name="name"
              label="Tên trường"
              rules={[{ required: true, message: 'Vui lòng nhập tên trường' }]}
            >
              <Input placeholder="Nhập tên trường" />
            </Form.Item>
            <Form.Item name="address" label="Địa chỉ">
              <TextArea rows={3} placeholder="Nhập địa chỉ" />
            </Form.Item>
          </>
        );

      case 'classes':
        return (
          <>
            <Form.Item
              name="name"
              label="Tên lớp"
              rules={[{ required: true, message: 'Vui lòng nhập tên lớp' }]}
            >
              <Input placeholder="Nhập tên lớp (VD: CNTT-K45)" />
            </Form.Item>
            <Form.Item
              name="school_id"
              label="Trường"
              rules={[{ required: true, message: 'Vui lòng chọn trường' }]}
            >
              <Select placeholder="Chọn trường">
                {schoolsDropdown.map((school) => (
                  <Select.Option key={school.id} value={school.id}>
                    {school.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </>
        );

      case 'subjects':
        return (
          <>
            <Form.Item
              name="code"
              label="Mã môn học"
              rules={[
                { required: true, message: 'Vui lòng nhập mã môn học' },
                { pattern: /^[A-Z0-9_-]+$/i, message: 'Mã chỉ chứa chữ cái, số, - và _' },
              ]}
            >
              <Input placeholder="VD: CNTT-101" style={{ textTransform: 'uppercase' }} />
            </Form.Item>
            <Form.Item
              name="name"
              label="Tên môn học"
              rules={[{ required: true, message: 'Vui lòng nhập tên môn học' }]}
            >
              <Input placeholder="Nhập tên môn học" />
            </Form.Item>
            <Form.Item name="description" label="Mô tả">
              <TextArea rows={3} placeholder="Nhập mô tả môn học" />
            </Form.Item>
          </>
        );

      case 'contexts':
        return (
          <>
            <Form.Item
              name="year"
              label="Năm học"
              rules={[
                { required: true, message: 'Vui lòng nhập năm học' },
                { pattern: /^\d{4}-\d{4}$/, message: 'Định dạng: YYYY-YYYY (VD: 2025-2026)' },
              ]}
            >
              <Input placeholder="VD: 2025-2026" />
            </Form.Item>
            <Form.Item
              name="semester"
              label="Học kỳ"
              rules={[{ required: true, message: 'Vui lòng chọn học kỳ' }]}
            >
              <Select placeholder="Chọn học kỳ">
                <Select.Option value={1}>Học kỳ 1</Select.Option>
                <Select.Option value={2}>Học kỳ 2</Select.Option>
                <Select.Option value={3}>Học kỳ Hè</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="level"
              label="Trình độ"
              rules={[{ required: true, message: 'Vui lòng chọn trình độ' }]}
            >
              <Select placeholder="Chọn trình độ">
                <Select.Option value="Associate">Cao đẳng</Select.Option>
                <Select.Option value="Bachelor">Đại học</Select.Option>
              </Select>
            </Form.Item>
          </>
        );

      default:
        return null;
    }
  };

  // Tab items
  const tabItems = [
    {
      key: 'schools',
      label: (
        <span>
          <BankOutlined /> Trường
        </span>
      ),
      children: (
        <CrudTable
          key={`schools-${refreshKey}`}
          title="Danh sách trường"
          columns={schoolColumns}
          fetchData={schoolService.getSchools}
          deleteItem={schoolService.deleteSchool}
          onAdd={handleSchoolAdd}
          onEdit={handleSchoolEdit}
          addButtonText="Thêm trường"
          searchPlaceholder="Tìm kiếm trường..."
        />
      ),
    },
    {
      key: 'classes',
      label: (
        <span>
          <TeamOutlined /> Lớp
        </span>
      ),
      children: (
        <CrudTable
          key={`classes-${refreshKey}`}
          title="Danh sách lớp"
          columns={classColumns}
          fetchData={classService.getClasses}
          deleteItem={classService.deleteClass}
          onAdd={handleClassAdd}
          onEdit={handleClassEdit}
          addButtonText="Thêm lớp"
          searchPlaceholder="Tìm kiếm lớp..."
        />
      ),
    },
    {
      key: 'subjects',
      label: (
        <span>
          <BookOutlined /> Môn học
        </span>
      ),
      children: (
        <CrudTable
          key={`subjects-${refreshKey}`}
          title="Danh sách môn học"
          columns={subjectColumns}
          fetchData={subjectService.getSubjects}
          deleteItem={subjectService.deleteSubject}
          onAdd={handleSubjectAdd}
          onEdit={handleSubjectEdit}
          addButtonText="Thêm môn học"
          searchPlaceholder="Tìm kiếm môn học..."
        />
      ),
    },
    {
      key: 'contexts',
      label: (
        <span>
          <CalendarOutlined /> Bối cảnh học thuật
        </span>
      ),
      children: (
        <CrudTable
          key={`contexts-${refreshKey}`}
          title="Danh sách bối cảnh học thuật"
          columns={contextColumns}
          fetchData={academicContextService.getContexts}
          deleteItem={academicContextService.deleteContext}
          onAdd={handleContextAdd}
          onEdit={handleContextEdit}
          addButtonText="Thêm bối cảnh"
          searchPlaceholder="Tìm kiếm..."
        />
      ),
    },
  ];

  // Form content (shared between Modal and Drawer)
  const formContent = (
    <Form form={form} layout="vertical" preserve={false}>
      {renderModalForm()}
    </Form>
  );

  // Footer buttons
  const footerButtons = (
    <Space>
      <Button onClick={() => setModalVisible(false)}>Hủy</Button>
      <Button type="primary" loading={submitting} onClick={handleModalSubmit}>
        {editingRecord ? 'Cập nhật' : 'Thêm mới'}
      </Button>
    </Space>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card styles={{ body: { padding: isMobile ? 12 : 24 } }}>
        <Title level={isMobile ? 4 : 3} style={{ marginBottom: isMobile ? 16 : 24 }}>
          Quản lý dữ liệu danh mục
        </Title>

        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          size={isMobile ? 'small' : 'large'}
          tabPosition={isMobile ? 'top' : 'top'}
        />
      </Card>

      {/* Mobile: Drawer for forms */}
      {isMobile ? (
        <Drawer
          title={modalTitle}
          placement="bottom"
          onClose={() => setModalVisible(false)}
          open={modalVisible}
          height="80%"
          extra={footerButtons}
        >
          {formContent}
        </Drawer>
      ) : (
        /* Desktop: Modal for forms */
        <Modal
          title={modalTitle}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={[
            <Button key="cancel" onClick={() => setModalVisible(false)}>
              Hủy
            </Button>,
            <Button
              key="submit"
              type="primary"
              loading={submitting}
              onClick={handleModalSubmit}
            >
              {editingRecord ? 'Cập nhật' : 'Thêm mới'}
            </Button>,
          ]}
          destroyOnHidden
        >
          {formContent}
        </Modal>
      )}
    </motion.div>
  );
}
