import { Card, Empty, Skeleton } from 'antd';
import { Pie } from '@ant-design/plots';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import useResponsive from '../../hooks/useResponsive';

// Document type labels in Vietnamese
const TYPE_LABELS = {
  syllabus: 'Giáo trình',
  teaching_schedule: 'Lịch giảng dạy',
  lesson_plan: 'Giáo án',
  examination_paper: 'Đề thi',
};

// Document type colors
const TYPE_COLORS = {
  syllabus: '#1890ff',
  teaching_schedule: '#52c41a',
  lesson_plan: '#faad14',
  examination_paper: '#eb2f96',
};

/**
 * DocumentTypePieChart Component
 * Displays document distribution by type as a pie chart
 */
export default function DocumentTypePieChart({ data, loading }) {
  const { isMobile } = useResponsive();

  // Transform data for chart
  const chartData = (data || []).map((item) => ({
    type: TYPE_LABELS[item.type] || item.type,
    value: item.count,
    key: item.type,
  }));

  const hasData = chartData.length > 0 && chartData.some((d) => d.value > 0);

  const config = {
    data: chartData,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    innerRadius: 0.5,
    color: chartData.map((item) => TYPE_COLORS[item.key] || '#8884d8'),
    label: {
      text: 'value',
      style: {
        fontWeight: 'bold',
        fontSize: isMobile ? 12 : 14,
      },
      position: 'outside',
    },
    legend: {
      color: {
        title: false,
        position: isMobile ? 'bottom' : 'right',
        rowPadding: 5,
      },
    },
    tooltip: {
      title: 'type',
      items: [
        {
          channel: 'y',
          name: 'Số lượng',
          valueFormatter: (value) => `${value} tài liệu`,
        },
      ],
    },
    interaction: {
      elementHighlight: true,
    },
    state: {
      inactive: { opacity: 0.5 },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <Card
        title="Phân bố theo loại tài liệu"
        styles={{
          body: {
            padding: isMobile ? 12 : 24,
            minHeight: isMobile ? 280 : 350,
          },
        }}
      >
        {loading ? (
          <div style={{ height: isMobile ? 240 : 300 }}>
            <Skeleton.Avatar
              active
              size={isMobile ? 200 : 250}
              shape="circle"
              style={{ display: 'block', margin: '0 auto' }}
            />
          </div>
        ) : hasData ? (
          <div style={{ height: isMobile ? 240 : 300 }}>
            <Pie {...config} />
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

DocumentTypePieChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      type: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
    })
  ),
  loading: PropTypes.bool,
};

DocumentTypePieChart.defaultProps = {
  data: [],
  loading: false,
};
