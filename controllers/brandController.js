const Brand = require("../models/Brand");

/*
  ➕ Create Brand
*/
exports.createBrand = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Brand name is required",
      });
    }

    // Prevent duplicate brand names
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      return res.status(400).json({
        message: "Brand already exists",
      });
    }

    const brand = await Brand.create({ name });

    res.status(201).json({
      message: "Brand created successfully",
      brand,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get All Brands
*/
exports.getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.findAll({
      order: [["createdAt", "DESC"]],
    });

    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get Single Brand
*/
exports.getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);

    if (!brand) {
      return res.status(404).json({ message: "Brand not found" });
    }

    res.json(brand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ✏ Update Brand
*/
exports.updateBrand = async (req, res) => {
  try {
    const { name, isActive } = req.body;

    const brand = await Brand.findByPk(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: "Brand not found" });
    }

    await brand.update({
      name: name ?? brand.name,
      isActive: isActive ?? brand.isActive,
    });

    res.json({
      message: "Brand updated successfully",
      brand,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ❌ Delete Brand
*/
exports.deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);

    if (!brand) {
      return res.status(404).json({ message: "Brand not found" });
    }

    await brand.destroy();

    res.json({ message: "Brand deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
