import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Select, Space, Input, Button, Row, Col, Drawer, Badge, Typography } from 'antd';
import { SearchOutlined, ClearOutlined, FilterOutlined, CloseOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import metadataService from '../services/metadata';
import useResponsive from '../hooks/useResponsive';
import { FilterBarSkeleton } from './Skeletons';

const { Search } = Input;
const { Text } = Typography;

/**
 * FilterBar Component
 * Provides cascading filter dropdowns for 6-axis metadata filtering
 * - Desktop: Sticky header with inline filters
 * - Mobile: Filter drawer with full-screen form
 * 
 * Cascade behavior: School → Class (filtered by school)
 */
export default function FilterBar({ onFilterChange, loading = false }) {
  const { isMobile } = useResponsive();
  const [searchParams] = useSearchParams();
  
  // Mobile drawer state
  const [drawerVisible, setDrawerVisible] = useState(false);
  
  // Metadata options
  const [metadata, setMetadata] = useState({
    schools: [],
    classes: [],
    subjects: [],
    academicContexts: [],
    documentTypes: [],
  });

  // Current filter values
  const [filters, setFilters] = useState({
    school_id: null,
    class_id: null,
    subject_id: null,
    context_id: null,
    type: searchParams.get('type') || null,
    search: '',
  });

  // Filtered classes based on selected school
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [loadingMetadata, setLoadingMetadata] = useState(true);

  // Load metadata on mount
  useEffect(() => {
    loadMetadata();
  }, []);

  // Filter classes when school changes (cascading)
  useEffect(() => {
    if (filters.school_id) {
      const filtered = metadata.classes.filter(
        (cls) => cls.school_id === filters.school_id
      );
      setFilteredClasses(filtered);
      
      // Clear class selection if current class is not in filtered list
      if (filters.class_id) {
        const classExists = filtered.some((cls) => cls.id === filters.class_id);
        if (!classExists) {
          handleFilterChange('class_id', null);
        }
      }
    } else {
      setFilteredClasses(metadata.classes);
    }
  }, [filters.school_id, metadata.classes]);

  const loadMetadata = async () => {
    try {
      setLoadingMetadata(true);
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
    } finally {
      setLoadingMetadata(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Notify parent of filter changes
    onFilterChange?.(newFilters);
  };

  const handleSearch = (value) => {
    handleFilterChange('search', value);
  };

  const clearFilters = () => {
    const clearedFilters = {
      school_id: null,
      class_id: null,
      subject_id: null,
      context_id: null,
      type: null,
      search: '',
    };
    setFilters(clearedFilters);
    onFilterChange?.(clearedFilters);
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== null && v !== ''
  );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== null && v !== ''
  ).length;

  // Filter form content (shared between desktop and mobile)
  const filterContent = (
    <>
      {/* School Filter */}
      <div style={{ marginBottom: isMobile ? 16 : 0 }}>
        {isMobile && <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Trường</Text>}
        <Select
          placeholder="Chọn trường"
          style={{ width: '100%' }}
          allowClear
          showSearch
          optionFilterProp="children"
          loading={loadingMetadata}
          value={filters.school_id}
          onChange={(value) => handleFilterChange('school_id', value)}
          options={metadata.schools.map((school) => ({
            value: school.id,
            label: school.name,
          }))}
        />
      </div>

      {/* Class Filter (Cascaded by School) */}
      <div style={{ marginBottom: isMobile ? 16 : 0 }}>
        {isMobile && <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Lớp</Text>}
        <Select
          placeholder="Chọn lớp"
          style={{ width: '100%' }}
          allowClear
          showSearch
          optionFilterProp="children"
          loading={loadingMetadata}
          value={filters.class_id}
          onChange={(value) => handleFilterChange('class_id', value)}
          options={filteredClasses.map((cls) => ({
            value: cls.id,
            label: cls.name,
          }))}
        />
      </div>

      {/* Subject Filter */}
      <div style={{ marginBottom: isMobile ? 16 : 0 }}>
        {isMobile && <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Môn học</Text>}
        <Select
          placeholder="Chọn môn học"
          style={{ width: '100%' }}
          allowClear
          showSearch
          optionFilterProp="children"
          loading={loadingMetadata}
          value={filters.subject_id}
          onChange={(value) => handleFilterChange('subject_id', value)}
          options={metadata.subjects.map((subject) => ({
            value: subject.id,
            label: `${subject.code} - ${subject.name}`,
          }))}
        />
      </div>

      {/* Academic Context Filter */}
      <div style={{ marginBottom: isMobile ? 16 : 0 }}>
        {isMobile && <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Học kỳ</Text>}
        <Select
          placeholder="Chọn học kỳ"
          style={{ width: '100%' }}
          allowClear
          showSearch
          optionFilterProp="children"
          loading={loadingMetadata}
          value={filters.context_id}
          onChange={(value) => handleFilterChange('context_id', value)}
          options={metadata.academicContexts.map((ctx) => ({
            value: ctx.id,
            label: ctx.display_name,
          }))}
        />
      </div>

      {/* Document Type Filter */}
      <div style={{ marginBottom: isMobile ? 16 : 0 }}>
        {isMobile && <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>Loại tài liệu</Text>}
        <Select
          placeholder="Loại tài liệu"
          style={{ width: '100%' }}
          allowClear
          loading={loadingMetadata}
          value={filters.type}
          onChange={(value) => handleFilterChange('type', value)}
          options={metadata.documentTypes.map((type) => ({
            value: type.value,
            label: type.label,
          }))}
        />
      </div>
    </>
  );

  // Show skeleton while loading metadata
  if (loadingMetadata && !isMobile) {
    return <FilterBarSkeleton />;
  }

  // Mobile: Filter button + Drawer
  if (isMobile) {
    return (
      <>
        <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
          <Search
            placeholder="Tìm kiếm..."
            allowClear
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onSearch={handleSearch}
            loading={loading}
            style={{ flex: 1 }}
          />
          <Badge count={activeFilterCount} size="small">
            <Button
              icon={<FilterOutlined />}
              onClick={() => setDrawerVisible(true)}
            />
          </Badge>
        </div>

        <Drawer
          title="Bộ lọc"
          placement="bottom"
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          className="filter-drawer-mobile"
          styles={{ wrapper: { height: '80vh' } }}
          extra={
            hasActiveFilters && (
              <Button
                type="link"
                danger
                icon={<ClearOutlined />}
                onClick={clearFilters}
              >
                Xóa bộ lọc
              </Button>
            )
          }
        >
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {filterContent}
              
              <div style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  block
                  size="large"
                  onClick={() => setDrawerVisible(false)}
                >
                  Áp dụng bộ lọc
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </Drawer>
      </>
    );
  }

  // Desktop: Sticky filter bar
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky-header"
      style={{
        padding: 16,
        marginBottom: 16,
        borderRadius: 8,
        background: '#fff',
      }}
    >
      <Row gutter={[12, 12]} align="middle">
        {/* School Filter */}
        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            placeholder="Chọn trường"
            style={{ width: '100%' }}
            allowClear
            showSearch
            optionFilterProp="children"
            loading={loadingMetadata}
            value={filters.school_id}
            onChange={(value) => handleFilterChange('school_id', value)}
            options={metadata.schools.map((school) => ({
              value: school.id,
              label: school.name,
            }))}
          />
        </Col>

        {/* Class Filter (Cascaded by School) */}
        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            placeholder="Chọn lớp"
            style={{ width: '100%' }}
            allowClear
            showSearch
            optionFilterProp="children"
            loading={loadingMetadata}
            value={filters.class_id}
            onChange={(value) => handleFilterChange('class_id', value)}
            options={filteredClasses.map((cls) => ({
              value: cls.id,
              label: cls.name,
            }))}
          />
        </Col>

        {/* Subject Filter */}
        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            placeholder="Chọn môn học"
            style={{ width: '100%' }}
            allowClear
            showSearch
            optionFilterProp="children"
            loading={loadingMetadata}
            value={filters.subject_id}
            onChange={(value) => handleFilterChange('subject_id', value)}
            options={metadata.subjects.map((subject) => ({
              value: subject.id,
              label: `${subject.code} - ${subject.name}`,
            }))}
          />
        </Col>

        {/* Academic Context Filter */}
        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            placeholder="Chọn học kỳ"
            style={{ width: '100%' }}
            allowClear
            showSearch
            optionFilterProp="children"
            loading={loadingMetadata}
            value={filters.context_id}
            onChange={(value) => handleFilterChange('context_id', value)}
            options={metadata.academicContexts.map((ctx) => ({
              value: ctx.id,
              label: ctx.display_name,
            }))}
          />
        </Col>

        {/* Document Type Filter */}
        <Col xs={24} sm={12} md={6} lg={3}>
          <Select
            placeholder="Loại tài liệu"
            style={{ width: '100%' }}
            allowClear
            loading={loadingMetadata}
            value={filters.type}
            onChange={(value) => handleFilterChange('type', value)}
            options={metadata.documentTypes.map((type) => ({
              value: type.value,
              label: type.label,
            }))}
          />
        </Col>

        {/* Search */}
        <Col xs={24} sm={12} md={6} lg={4}>
          <Search
            placeholder="Tìm kiếm..."
            allowClear
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onSearch={handleSearch}
            loading={loading}
          />
        </Col>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Col>
            <Button
              icon={<ClearOutlined />}
              onClick={clearFilters}
              type="link"
            >
              Xóa bộ lọc
            </Button>
          </Col>
        )}
      </Row>
    </motion.div>
  );
}

FilterBar.propTypes = {
  onFilterChange: PropTypes.func,
  loading: PropTypes.bool,
};
