const Item = require("../models/Item");
const Brand = require("../models/Brand");
const Category = require("../models/Category");
const fs = require("fs");
const path = require("path");

/*
  ➕ Create Item (Image Required)
  Fixes the 500 Error by providing the 'image' value during initial creation.
*/
exports.createItem = async (req, res) => {
  try {
    const { name, price, stock, sku, brandId, categoryId } = req.body;

    // 1. Verify the file reached the server
    if (!req.file) {
      return res.status(400).json({ message: "Item image is required" });
    }

    // 2. Validate brand and category exist
    const brand = await Brand.findByPk(brandId);
    if (!brand) return res.status(404).json({ message: "Brand not found" });

    const category = await Category.findByPk(categoryId);
    if (!category) return res.status(404).json({ message: "Category not found" });

    // 3. FIX: Create the item using the current multer filename as a placeholder
    // This prevents the 'notNull' violation
    const item = await Item.create({
      name,
      price,
      stock,
      sku,
      brandId,
      categoryId,
      image: req.file.filename, // Temporary value to satisfy the database
    });

    // 4. Now rename the file to your desired format (itemId.ext)
    const ext = path.extname(req.file.originalname);
    const newFileName = `${item.id}${ext}`;
    const oldPath = path.join("uploads", req.file.filename);
    const newPath = path.join("uploads", newFileName);

    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newPath);
    }

    // 5. Update the record with the final formatted name
    item.image = newFileName;
    await item.save();

    res.status(201).json({
      message: "Item created successfully",
      item,
    });
  } catch (error) {
    // Cleanup: If DB fails, delete the uploaded file to prevent junk files
    if (req.file) {
      const filePath = path.join("uploads", req.file.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get All Items (Includes Brand + Category data)
*/
exports.getAllItems = async (req, res) => {
  try {
    const { brandId, categoryId } = req.query;

    const whereCondition = {};

    if (brandId) {
      whereCondition.brandId = brandId;
    }

    if (categoryId) {
      whereCondition.categoryId = categoryId;
    }

    const items = await Item.findAll({
      where: whereCondition,
      include: [
        { model: Brand, attributes: ["id", "name"] },
        { model: Category, attributes: ["id", "name"] }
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
        {
          model: Brand,
          attributes: ["id", "name"],
        },
        {
          model: Category,
          attributes: ["id", "name"],
        },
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
  ✏️ Update Item (Optional Image Update)
*/
exports.updateItem = async (req, res) => {
  try {
    const { name, price, stock, sku, brandId, categoryId, isActive } = req.body;

    const item = await Item.findByPk(req.params.id);
    if (!item) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: "Item not found" });
    }

    // Validate brand & category if provided
    if (brandId) {
      const brand = await Brand.findByPk(brandId);
      if (!brand) return res.status(404).json({ message: "Brand not found" });
    }

    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) return res.status(404).json({ message: "Category not found" });
    }

    // 🖼️ If a new image is uploaded, handle replacement
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const newFileName = `${item.id}${ext}`;
      const oldPath = path.join("uploads", req.file.filename);
      const newPath = path.join("uploads", newFileName);

      // Delete the existing physical file
      if (item.image) {
        const existingPath = path.join("uploads", item.image);
        if (fs.existsSync(existingPath)) {
          fs.unlinkSync(existingPath);
        }
      }

      // Move/Rename the new file
      if (fs.existsSync(oldPath)) {
        fs.renameSync(oldPath, newPath);
      }

      item.image = newFileName;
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
  ❌ Delete Item (Also removes physical image file)
*/
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Safely delete the image from the server storage
    if (item.image) {
      const imagePath = path.join("uploads", item.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await item.destroy();

    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};