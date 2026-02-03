import { Result, Button, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
  HomeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import PropTypes from 'prop-types';

const { Paragraph } = Typography;

/**
 * SuccessPage Component
 * Display success result after an operation
 */
export function SuccessPage({
  title = 'Thành công!',
  subTitle = 'Thao tác đã được thực hiện thành công.',
  extra,
  onBack,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}
    >
      <Result
        status="success"
        title={title}
        subTitle={subTitle}
        extra={
          extra || (
            <Button
              type="primary"
              icon={<HomeOutlined />}
              onClick={onBack || (() => navigate('/dashboard'))}
            >
              Về trang chủ
            </Button>
          )
        }
      />
    </motion.div>
  );
}

SuccessPage.propTypes = {
  title: PropTypes.string,
  subTitle: PropTypes.string,
  extra: PropTypes.node,
  onBack: PropTypes.func,
};

/**
 * ErrorPage Component
 * Display error result with retry option
 */
export function ErrorPage({
  title = 'Có lỗi xảy ra',
  subTitle = 'Đã xảy ra lỗi trong quá trình xử lý. Vui lòng thử lại.',
  onRetry,
  onBack,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}
    >
      <Result
        status="error"
        title={title}
        subTitle={subTitle}
        extra={[
          onRetry && (
            <Button key="retry" type="primary" icon={<ReloadOutlined />} onClick={onRetry}>
              Thử lại
            </Button>
          ),
          <Button key="back" icon={<HomeOutlined />} onClick={onBack || (() => navigate('/dashboard'))}>
            Về trang chủ
          </Button>,
        ].filter(Boolean)}
      />
    </motion.div>
  );
}

ErrorPage.propTypes = {
  title: PropTypes.string,
  subTitle: PropTypes.string,
  onRetry: PropTypes.func,
  onBack: PropTypes.func,
};

/**
 * WarningPage Component
 * Display warning result
 */
export function WarningPage({
  title = 'Cảnh báo',
  subTitle = 'Vui lòng kiểm tra lại thông tin.',
  extra,
  onBack,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}
    >
      <Result
        status="warning"
        title={title}
        subTitle={subTitle}
        extra={
          extra || (
            <Button
              type="primary"
              icon={<HomeOutlined />}
              onClick={onBack || (() => navigate(-1))}
            >
              Quay lại
            </Button>
          )
        }
      />
    </motion.div>
  );
}

WarningPage.propTypes = {
  title: PropTypes.string,
  subTitle: PropTypes.string,
  extra: PropTypes.node,
  onBack: PropTypes.func,
};

/**
 * InfoPage Component
 * Display informational result
 */
export function InfoPage({
  title = 'Thông tin',
  subTitle,
  extra,
  onBack,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}
    >
      <Result
        status="info"
        title={title}
        subTitle={subTitle}
        extra={
          extra || (
            <Button
              type="primary"
              icon={<HomeOutlined />}
              onClick={onBack || (() => navigate(-1))}
            >
              Quay lại
            </Button>
          )
        }
      />
    </motion.div>
  );
}

InfoPage.propTypes = {
  title: PropTypes.string,
  subTitle: PropTypes.string,
  extra: PropTypes.node,
  onBack: PropTypes.func,
};

/**
 * EmptyState Component
 * Display when no data is available
 */
export function EmptyState({
  title = 'Không có dữ liệu',
  description = 'Chưa có dữ liệu để hiển thị.',
  icon,
  action,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 64,
          color: '#d9d9d9',
          marginBottom: 16,
        }}
      >
        {icon || <InfoCircleFilled />}
      </div>
      <Paragraph strong style={{ fontSize: 16, marginBottom: 8 }}>
        {title}
      </Paragraph>
      <Paragraph type="secondary" style={{ marginBottom: 24 }}>
        {description}
      </Paragraph>
      {action}
    </motion.div>
  );
}

EmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  icon: PropTypes.node,
  action: PropTypes.node,
};

export default {
  SuccessPage,
  ErrorPage,
  WarningPage,
  InfoPage,
  EmptyState,
};
