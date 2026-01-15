// Script to import sample posts into MongoDB
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Post = require('./models/Post');

async function importPosts() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pawcare');
    console.log('✅ Connected to MongoDB');

    // Use your admin user ID
    const authorId = '69625eccf8f1601bc7f941a4';
    console.log('📝 Using author ID:', authorId);

    // Read sample data from parent directory
    const postsData = JSON.parse(
      fs.readFileSync(path.join(__dirname, '..', 'posts-sample-data.json'), 'utf8')
    );

    // Clear existing posts
    const deleteResult = await Post.deleteMany({});
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing posts`);

    // Import posts
    const posts = postsData.map(post => ({
      ...post,
      authorId: new mongoose.Types.ObjectId(authorId),
      publishedAt: new Date(post.publishedAt),
      tagIds: []
    }));

    const result = await Post.insertMany(posts);
    console.log(`✅ Successfully imported ${result.length} posts!`);

    // Display imported posts
    result.forEach((post, index) => {
      console.log(`${index + 1}. ${post.title}`);
      console.log(`   Slug: ${post.slug}`);
      console.log(`   Status: ${post.status}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing posts:', error);
    process.exit(1);
  }
}

importPosts();
