// Test script để decode token và kiểm tra roles
const jwt = require('jsonwebtoken');

// Paste token của bạn vào đây (lấy từ localStorage trong browser console: localStorage.getItem('pawhouse_token'))
const token = 'PASTE_YOUR_TOKEN_HERE';

const JWT_SECRET = 'pawhouse_jwt_secret_2026_change_in_production';

try {
  const decoded = jwt.verify(token, JWT_SECRET);
  console.log('✅ Token hợp lệ!');
  console.log('\n📋 Nội dung token:');
  console.log(JSON.stringify(decoded, null, 2));
  
  console.log('\n👤 User Info:');
  console.log('- userId:', decoded.userId);
  console.log('- email:', decoded.email);
  console.log('- roles:', decoded.roles);
  console.log('- Has admin role?', decoded.roles?.includes('admin'));
} catch (error) {
  console.error('❌ Token không hợp lệ:', error.message);
}
