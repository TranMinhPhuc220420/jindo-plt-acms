import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HomeOutlined } from '@ant-design/icons';

/**
 * NotFoundPage Component
 * 404 Error page with animation and navigation
 */
export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Result
          status="404"
          title="404"
          subTitle="Xin lỗi, trang bạn tìm kiếm không tồn tại."
          extra={
            <Button
              type="primary"
              icon={<HomeOutlined />}
              onClick={() => navigate('/dashboard')}
              size="large"
            >
              Về trang chủ
            </Button>
          }
        />
      </motion.div>
    </div>
  );
}
