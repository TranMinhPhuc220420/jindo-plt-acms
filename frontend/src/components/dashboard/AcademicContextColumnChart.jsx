import { Card, Empty, Skeleton } from 'antd';
import { Column } from '@ant-design/plots';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import useResponsive from '../../hooks/useResponsive';

// Semester colors
const SEMESTER_COLORS = {
  1: '#1890ff',
  2: '#52c41a',
  3: '#faad14',
};

/**
 * AcademicContextColumnChart Component
 * Displays document distribution across academic years and semesters
 */
export default function AcademicContextColumnChart({ data, loading }) {
  const { isMobile } = useResponsive();

  // Transform data for chart with semester grouping
  const chartData = (data || []).map((item) => ({
    category: item.category || `${item.year} - HK${item.semester}`,
    year: item.year,
    semester: `Học kỳ ${item.semester}`,
    value: item.count,
    semesterKey: item.semester,
  }));

  const hasData = chartData.length > 0 && chartData.some((d) => d.value > 0);

  const config = {
    data: chartData,
    xField: 'category',
    yField: 'value',
    colorField: 'semester',
    color: ({ semester }) => {
      const semesterNum = parseInt(semester.replace('Học kỳ ', ''), 10);
      return SEMESTER_COLORS[semesterNum] || '#8884d8';
    },
    label: {
      text: 'value',
      textBaseline: 'bottom',
      style: {
        fontSize: isMobile ? 10 : 12,
        fontWeight: 500,
      },
    },
    legend: {
      color: {
        title: false,
        position: 'top-right',
      },
    },
    axis: {
      x: {
        title: false,
        labelSpacing: 8,
        labelAutoRotate: true,
        labelAutoHide: false,
        style: {
          labelFontSize: isMobile ? 10 : 12,
        },
      },
      y: {
        title: 'Số lượng tài liệu',
        titleFontSize: isMobile ? 10 : 12,
        labelFormatter: (v) => `${v}`,
      },
    },
    tooltip: {
      title: 'category',
      items: [
        {
          channel: 'y',
          name: 'Số lượng',
          valueFormatter: (value) => `${value} tài liệu`,
        },
      ],
    },
    interaction: {
      elementHighlight: { background: true },
    },
    state: {
      inactive: { opacity: 0.5 },
    },
    style: {
      radiusTopLeft: 4,
      radiusTopRight: 4,
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: 0.3 }}
    >
      <Card
        title="Tài liệu theo năm học & học kỳ"
        styles={{
          body: {
            padding: isMobile ? 12 : 24,
            minHeight: isMobile ? 280 : 350,
          },
        }}
      >
        {loading ? (
          <div style={{ height: isMobile ? 240 : 300 }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </div>
        ) : hasData ? (
          <div
            style={{
              height: isMobile ? 240 : 300,
              overflowX: isMobile ? 'auto' : 'visible',
            }}
          >
            <Column {...config} />
          </div>
        ) : (
          <Empty
            description="Chưa có dữ liệu"
            style={{ padding: isMobile ? 40 : 60 }}
          />
        )}
      </Card>
    </motion.div>
  );
}

AcademicContextColumnChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      year: PropTypes.string,
      semester: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      category: PropTypes.string,
      count: PropTypes.number.isRequired,
    })
  ),
  loading: PropTypes.bool,
};

AcademicContextColumnChart.defaultProps = {
  data: [],
  loading: false,
};
