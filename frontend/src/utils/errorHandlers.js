/**
 * Global error handlers for unhandled exceptions and promise rejections
 */

// Xử lý các lỗi không bắt được trong promise
const setupGlobalErrorHandlers = () => {
  window.addEventListener('unhandledrejection', (event) => {
    // Ngăn chặn hiển thị lỗi mặc định trên console
    event.preventDefault();
    
    // Ghi log lỗi nhưng không hiển thị trên console
    console.debug('Unhandled Promise Rejection:', event.reason);
    
    // Nếu là lỗi từ extension hoặc bên thứ ba, không hiển thị
    if (event.reason && event.reason.toString().includes('onboarding')) {
      return;
    }
    
    // Các lỗi khác vẫn được log bình thường
    if (process.env.NODE_ENV !== 'production') {
      console.error('Unhandled Promise Rejection:', event.reason);
    }
  });

  // Xử lý các lỗi không bắt được
  window.addEventListener('error', (event) => {
    // Nếu là lỗi từ extension hoặc bên thứ ba, không hiển thị
    if (event.message && event.message.includes('onboarding')) {
      event.preventDefault();
      return;
    }
  });
};

export default setupGlobalErrorHandlers;

