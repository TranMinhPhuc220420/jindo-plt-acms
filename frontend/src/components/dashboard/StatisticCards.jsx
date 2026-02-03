import { Card, Statistic, Row, Col, Skeleton } from 'antd';
import { motion } from 'framer-motion';
import { 
  FileText, 
  BookOpen, 
  GraduationCap, 
  Calendar 
} from 'lucide-react';
import PropTypes from 'prop-types';
import useResponsive from '../../hooks/useResponsive';

/**
 * StatisticCards Component
 * Displays key metrics in a responsive grid layout
 */
export default function StatisticCards({ stats, loading }) {
  const { isMobile, isTablet } = useResponsive();

  const cardData = [
    {
      key: 'total',
      title: 'Tổng tài liệu',
      value: stats?.total || 0,
      icon: FileText,
      color: '#1890ff',
      bgColor: '#e6f7ff',
    },
    {
      key: 'this_semester',
      title: 'Học kỳ này',
      value: stats?.this_semester || 0,
      icon: Calendar,
      color: '#52c41a',
      bgColor: '#f6ffed',
    },
    {
      key: 'subjects',
      title: 'Môn học',
      value: stats?.subject_count || 0,
      icon: BookOpen,
      color: '#faad14',
      bgColor: '#fffbe6',
    },
    {
      key: 'classes',
      title: 'Lớp học',
      value: stats?.class_count || 0,
      icon: GraduationCap,
      color: '#eb2f96',
      bgColor: '#fff0f6',
    },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
      },
    }),
  };

  if (loading) {
    return (
      <Row gutter={[16, 16]}>
        {[1, 2, 3, 4].map((i) => (
          <Col xs={12} sm={12} md={6} key={i}>
            <Card>
              <Skeleton active paragraph={{ rows: 1 }} />
            </Card>
          </Col>
        ))}
      </Row>
    );
  }

  return (
    <Row gutter={[16, 16]}>
      {cardData.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <Col xs={12} sm={12} md={6} key={card.key}>
            <motion.div
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              whileHover={{ y: -4, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                styles={{
                  body: {
                    padding: isMobile ? 16 : 24,
                  },
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? 12 : 16,
                  }}
                >
                  <div
                    style={{
                      width: isMobile ? 40 : 56,
                      height: isMobile ? 40 : 56,
                      borderRadius: 12,
                      backgroundColor: card.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComponent
                      size={isMobile ? 20 : 28}
                      color={card.color}
                      strokeWidth={2}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Statistic
                      title={
                        <span
                          style={{
                            fontSize: isMobile ? 12 : 14,
                            color: '#8c8c8c',
                          }}
                        >
                          {card.title}
                        </span>
                      }
                      value={card.value}
                      valueStyle={{
                        fontSize: isMobile ? 24 : 32,
                        fontWeight: 600,
                        color: card.color,
                      }}
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          </Col>
        );
      })}
    </Row>
  );
}

StatisticCards.propTypes = {
  stats: PropTypes.shape({
    total: PropTypes.number,
    this_semester: PropTypes.number,
    subject_count: PropTypes.number,
    class_count: PropTypes.number,
  }),
  loading: PropTypes.bool,
};

StatisticCards.defaultProps = {
  stats: null,
  loading: false,
};
