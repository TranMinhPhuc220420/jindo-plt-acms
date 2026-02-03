import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Button,
  Space,
  Input,
  Popconfirm,
  message,
  Typography,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import PropTypes from 'prop-types';

const { Text } = Typography;

/**
 * CrudTable Component
 * Reusable table with CRUD operations for master data management
 */
export default function CrudTable({
  title,
  columns,
  fetchData,
  deleteItem,
  onAdd,
  onEdit,
  rowKey = 'id',
  searchPlaceholder = 'Tìm kiếm...',
  addButtonText = 'Thêm mới',
  extraFilters = null,
}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [sortInfo, setSortInfo] = useState({});

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        page: pagination.current,
        per_page: pagination.pageSize,
        search: searchText || undefined,
        sort_field: sortInfo.field,
        sort_order: sortInfo.order === 'ascend' ? 'asc' : sortInfo.order === 'descend' ? 'desc' : undefined,
      };

      // Remove undefined values
      Object.keys(params).forEach((key) => {
        if (params[key] === undefined) delete params[key];
      });

      const response = await fetchData(params);
      
      setData(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.meta?.total || 0,
      }));
    } catch (error) {
      console.error('Failed to load data:', error);
      message.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [fetchData, pagination.current, pagination.pageSize, searchText, sortInfo]);

  // Load on mount and when dependencies change
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Handle table change
  const handleTableChange = (paginationInfo, _, sorter) => {
    setPagination({
      ...pagination,
      current: paginationInfo.current,
      pageSize: paginationInfo.pageSize,
    });
    setSortInfo({
      field: sorter.field,
      order: sorter.order,
    });
  };

  // Handle delete
  const handleDelete = async (record) => {
    try {
      await deleteItem(record[rowKey]);
      message.success('Xóa thành công!');
      loadData();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Không thể xóa';
      message.error(errorMsg);
    }
  };

  // Add action column
  const actionColumn = {
    title: 'Thao tác',
    key: 'actions',
    width: 120,
    fixed: 'right',
    render: (_, record) => (
      <Space size="small">
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={() => onEdit(record)}
        />
        <Popconfirm
          title="Xác nhận xóa"
          description="Bạn có chắc muốn xóa mục này?"
          onConfirm={() => handleDelete(record)}
          okText="Xóa"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      </Space>
    ),
  };

  const tableColumns = [...columns, actionColumn];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <Text strong style={{ fontSize: 18 }}>{title}</Text>
        
        <Space wrap>
          {extraFilters}
          <Input.Search
            placeholder={searchPlaceholder}
            allowClear
            onSearch={handleSearch}
            style={{ width: 250 }}
            prefix={<SearchOutlined />}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={loadData}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={onAdd}
          >
            {addButtonText}
          </Button>
        </Space>
      </div>

      {/* Table */}
      <Table
        columns={tableColumns}
        dataSource={data}
        rowKey={rowKey}
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} của ${total} mục`,
        }}
        onChange={handleTableChange}
        size="middle"
        scroll={{ x: 'max-content' }}
      />
    </div>
  );
}

CrudTable.propTypes = {
  title: PropTypes.string.isRequired,
  columns: PropTypes.array.isRequired,
  fetchData: PropTypes.func.isRequired,
  deleteItem: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  rowKey: PropTypes.string,
  searchPlaceholder: PropTypes.string,
  addButtonText: PropTypes.string,
  extraFilters: PropTypes.node,
};
