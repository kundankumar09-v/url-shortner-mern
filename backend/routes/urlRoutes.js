const express = require("express");
const router = express.Router();
const shortid = require("shortid");

const Url = require("../models/Url");
const auth = require("../middleware/authMiddleware");

/**
 * @route   POST /api/url/shorten
 * @desc    Create a short URL
 * @access  Private
 */
router.post("/shorten", auth, async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ message: "Original URL is required" });
    }

    const shortCode = shortid.generate();

    const url = await Url.create({
      originalUrl,
      shortCode,
      user: req.user.id
    });

    res.status(201).json({
      message: "Short URL created",
      shortUrl: `http://localhost:5000/${shortCode}`,
      url
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   GET /api/url/my-urls
 * @desc    Get all URLs created by logged-in user
 * @access  Private
 */
router.get("/my-urls", auth, async (req, res) => {
  try {
    const urls = await Url.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.json(urls);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   DELETE /api/url/:id
 * @desc    Delete a short URL (only owner)
 * @access  Private
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const url = await Url.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    await url.deleteOne();

    res.json({ message: "URL deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
