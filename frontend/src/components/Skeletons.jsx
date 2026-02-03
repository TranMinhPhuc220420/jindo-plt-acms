import { Card, Skeleton, Space } from 'antd';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * DocumentCardSkeleton Component
 * Skeleton loading state for DocumentCard
 */
export function DocumentCardSkeleton({ count = 3 }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card style={{ marginBottom: 12 }} styles={{ body: { padding: 16 } }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <Skeleton.Avatar active size={56} shape="square" />
              <div style={{ flex: 1 }}>
                <Skeleton active paragraph={{ rows: 1, width: '80%' }} title={{ width: '60%' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Skeleton.Button active size="small" style={{ width: 80 }} />
              <Skeleton.Button active size="small" style={{ width: 100 }} />
              <Skeleton.Button active size="small" style={{ width: 90 }} />
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

DocumentCardSkeleton.propTypes = {
  count: PropTypes.number,
};

/**
 * TableSkeleton Component
 * Skeleton loading state for Table view
 */
export function TableSkeleton({ rows = 5, columns = 6 }) {
  return (
    <div style={{ background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          padding: '12px 16px',
          background: '#fafafa',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} style={{ flex: i === 0 ? 2 : 1, padding: '0 8px' }}>
            <Skeleton.Button active size="small" block style={{ height: 16 }} />
          </div>
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <motion.div
          key={rowIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: rowIndex * 0.05 }}
          style={{
            display: 'flex',
            padding: '16px',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div key={colIndex} style={{ flex: colIndex === 0 ? 2 : 1, padding: '0 8px' }}>
              <Skeleton.Input
                active
                size="small"
                style={{ width: colIndex === 0 ? '80%' : '60%', height: 18 }}
              />
            </div>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

TableSkeleton.propTypes = {
  rows: PropTypes.number,
  columns: PropTypes.number,
};

/**
 * FilterBarSkeleton Component
 * Skeleton loading state for FilterBar
 */
export function FilterBarSkeleton() {
  return (
    <Card style={{ marginBottom: 16 }} styles={{ body: { padding: 16 } }}>
      <Space wrap style={{ width: '100%' }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton.Input
            key={i}
            active
            size="default"
            style={{ width: 150, height: 32 }}
          />
        ))}
        <Skeleton.Button active size="default" style={{ width: 100 }} />
      </Space>
    </Card>
  );
}

/**
 * DashboardCardSkeleton Component
 * Skeleton loading state for Dashboard stat cards
 */
export function DashboardCardSkeleton({ count = 4 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card styles={{ body: { padding: 24, textAlign: 'center' } }}>
            <Skeleton.Avatar active size={48} style={{ marginBottom: 16 }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '60%' }} />
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

DashboardCardSkeleton.propTypes = {
  count: PropTypes.number,
};

/**
 * MetadataSelectSkeleton Component
 * Skeleton loading state for cascading select dropdowns
 */
export function MetadataSelectSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i}>
          <Skeleton.Input
            active
            size="small"
            style={{ width: 100, height: 14, marginBottom: 8 }}
          />
          <Skeleton.Input active size="large" block style={{ height: 40 }} />
        </div>
      ))}
    </div>
  );
}
