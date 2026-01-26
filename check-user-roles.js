// Check user roles trong database
const mongoose = require('../services/auth-service/node_modules/mongoose');

const MONGO_URI = 'mongodb://127.0.0.1:27017/pawcare';

async function checkUserRoles() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Kết nối MongoDB thành công\n');

    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false, collection: 'users' }));
    
    const users = await User.find({}, 'email roles isVerified status').lean();
    
    console.log('📋 Danh sách users:\n');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email}`);
      console.log(`   - Roles: ${JSON.stringify(user.roles)}`);
      console.log(`   - Verified: ${user.isVerified}`);
      console.log(`   - Status: ${user.status}`);
      console.log(`   - Has admin? ${user.roles?.includes('admin') ? '✅' : '❌'}`);
      console.log('');
    });

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
}

checkUserRoles();
