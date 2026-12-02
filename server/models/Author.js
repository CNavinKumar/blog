const mongoose = require('mongoose');
const slugify = require('slugify');

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide author name'],
      trim: true,
      maxlength: [100, 'Author name cannot exceed 100 characters'],
    },
    username: {
      type: String,
      required: [true, 'Please provide author username'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide author email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [600, 'Bio cannot exceed 600 characters'],
      default: '',
    },
    avatar: {
      type: String,
      default: '/images/authors/navin-kumar.jpg',
    },
    role: {
      type: String,
      default: 'Staff Software Contributor',
      maxlength: 100,
    },
    twitter: {
      type: String,
      default: '',
    },
    linkedin: {
      type: String,
      default: '',
    },
    github: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

authorSchema.pre('validate', function (next) {
  if (!this.username && this.name) {
    this.username = slugify(this.name, { lower: true, strict: true, replacement: '' });
  }
  next();
});

module.exports = mongoose.model('Author', authorSchema);
