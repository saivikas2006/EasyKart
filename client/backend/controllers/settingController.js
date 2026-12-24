import Setting from "../models/Setting.js";

export const getSettings = async (req, res) => {
  let settings = await Setting.findOne();

  // Create default settings if none exist
  if (!settings) {
    settings = await Setting.create({
      storeName: "EasyKart",
    });
  }

  res.json({ success: true, settings });
};

export const updateSettings = async (req, res) => {
  let settings = await Setting.findOne();

  // Create settings if missing
  if (!settings) {
    settings = await Setting.create(req.body);
  } else {
    settings = await Setting.findByIdAndUpdate(settings._id, req.body, {
      new: true,
      runValidators: true,
    });
  }

  res.json({ success: true, message: "Settings updated successfully", settings });
};
