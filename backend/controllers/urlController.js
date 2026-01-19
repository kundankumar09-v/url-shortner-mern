const Url = require("../models/Url");
const { nanoid } = require("nanoid");

exports.createShortUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ message: "URL is required" });
    }

    const shortCode = nanoid(8);

    const url = await Url.create({
      originalUrl,
      shortCode,
      user: req.user.id
    });

    res.status(201).json({
      message: "Short URL created",
      shortUrl: `http://localhost:5000/${url.shortCode}`,
      url
    });
  } catch (error) {
    console.error("Create URL Error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserUrls = async (req, res) => {
  try {
    const urls = await Url.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(urls);
  } catch (error) {
    console.error("Get URLs Error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.redirectUrl = async (req, res) => {
  try {
    const { code } = req.params;

    const url = await Url.findOne({ shortCode: code });

    if (!url) {
      return res.status(404).json({ message: "URL not found" });
    }

    url.clicks += 1;
    await url.save();

    res.redirect(url.originalUrl);
  } catch (error) {
    console.error("Redirect Error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
