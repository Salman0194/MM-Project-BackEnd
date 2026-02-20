const Item = require("../models/Item");
const Brand = require("../models/Brand");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

/*
  🔹 Helper: Upload buffer to Cloudinary
*/
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "items" },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

/*
  ➕ Create Item
*/
exports.createItem = async (req, res) => {
  try {
    const { name, price, stock, sku, brandId, categoryId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Item image is required" });
    }

    const brand = await Brand.findByPk(brandId);
    if (!brand) return res.status(404).json({ message: "Brand not found" });

    const category = await Category.findByPk(categoryId);
    if (!category) return res.status(404).json({ message: "Category not found" });

    // Upload image to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);

    const item = await Item.create({
      name,
      price,
      stock,
      sku,
      brandId,
      categoryId,
      image: result.secure_url,     // Save image URL
      imagePublicId: result.public_id, // Save public_id for delete
    });

    res.status(201).json({
      message: "Item created successfully",
      item,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get All Items
*/
exports.getAllItems = async (req, res) => {
  try {
    const { brandId, categoryId } = req.query;

    const whereCondition = {};

    if (brandId) whereCondition.brandId = brandId;
    if (categoryId) whereCondition.categoryId = categoryId;

    const items = await Item.findAll({
      where: whereCondition,
      include: [
        { model: Brand, attributes: ["id", "name"] },
        { model: Category, attributes: ["id", "name"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get Single Item
*/
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id, {
      include: [
        { model: Brand, attributes: ["id", "name"] },
        { model: Category, attributes: ["id", "name"] },
      ],
    });

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ✏️ Update Item
*/
exports.updateItem = async (req, res) => {
  try {
    const { name, price, stock, sku, brandId, categoryId, isActive } = req.body;

    const item = await Item.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (brandId) {
      const brand = await Brand.findByPk(brandId);
      if (!brand) return res.status(404).json({ message: "Brand not found" });
    }

    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) return res.status(404).json({ message: "Category not found" });
    }

    // If new image uploaded
    if (req.file) {
      // Delete old image from Cloudinary
      if (item.imagePublicId) {
        await cloudinary.uploader.destroy(item.imagePublicId);
      }

      const result = await uploadToCloudinary(req.file.buffer);

      item.image = result.secure_url;
      item.imagePublicId = result.public_id;
    }

    await item.update({
      name: name ?? item.name,
      price: price ?? item.price,
      stock: stock ?? item.stock,
      sku: sku ?? item.sku,
      brandId: brandId ?? item.brandId,
      categoryId: categoryId ?? item.categoryId,
      isActive: isActive ?? item.isActive,
      image: item.image,
      imagePublicId: item.imagePublicId,
    });

    res.json({
      message: "Item updated successfully",
      item,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ❌ Delete Item
*/
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Delete image from Cloudinary
    if (item.imagePublicId) {
      await cloudinary.uploader.destroy(item.imagePublicId);
    }

    await item.destroy();

    res.json({ message: "Item deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};