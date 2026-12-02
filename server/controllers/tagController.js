const slugify = require('slugify');
const Tag = require('../models/Tag');
const Article = require('../models/Article');

// @desc    Get all tags with published article counts
// @route   GET /api/tags
// @access  Public
exports.getTags = async (req, res) => {
  try {
    const tags = await Tag.find().sort({ name: 1 });
    const tagsWithCount = await Promise.all(
      tags.map(async (tag) => {
        const articleCount = await Article.countDocuments({
          tags: tag._id,
          status: 'published',
        });
        return {
          ...tag.toObject(),
          articleCount,
        };
      })
    );

    res.status(200).json({ success: true, count: tagsWithCount.length, data: tagsWithCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new tag
// @route   POST /api/tags
// @access  Private (Admin)
exports.createTag = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide tag name' });
    }
    const slug = slugify(name.trim(), { lower: true, strict: true });
    const existing = await Tag.findOne({ slug });
    if (existing) {
      return res.status(200).json({ success: true, data: existing });
    }

    const tag = await Tag.create({ name: name.trim(), slug });
    res.status(201).json({ success: true, data: tag });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete tag
// @route   DELETE /api/tags/:id
// @access  Private (Admin)
exports.deleteTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) {
      return res.status(404).json({ success: false, message: 'Tag not found' });
    }

    await Article.updateMany({ tags: tag._id }, { $pull: { tags: tag._id } });
    await tag.deleteOne();
    res.status(200).json({ success: true, message: 'Tag removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
