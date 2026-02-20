const Quote = require("../models/Quote");
const Item = require("../models/Item");
const Brand = require("../models/Brand");
const Category = require("../models/Category");

/*
  ➕ Create Quote
*/
exports.createQuote = async (req, res) => {
  try {
    const { customerName, customerEmail, quantity, itemId, notes } = req.body;

    const item = await Item.findByPk(itemId);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const totalPrice = quantity * item.price;

    const quote = await Quote.create({
      customerName,
      customerEmail,
      quantity,
      totalPrice,
      itemId,
      notes,
    });

    res.status(201).json({
      message: "Quote created successfully",
      quote,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get All Quotes (with full hierarchy)
*/
exports.getAllQuotes = async (req, res) => {
  try {
    const quotes = await Quote.findAll({
      include: {
        model: Item,
        include: {
          model: Brand,
          include: Category,
        },
      },
    });

    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  📥 Get Single Quote
*/
exports.getQuoteById = async (req, res) => {
  try {
    const quote = await Quote.findByPk(req.params.id, {
      include: {
        model: Item,
        include: {
          model: Brand,
          include: Category,
        },
      },
    });

    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ✏ Update Quote Status (Admin Only)
*/
exports.updateQuoteStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const quote = await Quote.findByPk(req.params.id);

    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    await quote.update({ status });

    res.json({
      message: "Quote status updated",
      quote,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
  ❌ Delete Quote
*/
exports.deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findByPk(req.params.id);

    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    await quote.destroy();

    res.json({ message: "Quote deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
