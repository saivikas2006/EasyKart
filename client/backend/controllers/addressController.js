import Address from "../models/Address.js";

export const addAddress = async (req, res) => {
  const address = await Address.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json({ success: true, message: "Address Added Successfully", address });
};

export const getAddresses = async (req, res) => {
  const addresses = await Address.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  res.json({ success: true, addresses });
};

export const updateAddress = async (req, res) => {
  const address = await Address.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user._id,
    },
    { $set: { ...req.body, user: req.user._id } },
    {
      runValidators: true,
      new: true,
    },
  );

  if (!address) {
    return res.status(404).json({ success: false, message: "Address not found" });
  }

  res.json({ success: true, message: "Address Updated Successfully", address });
};

export const deleteAddress = async (req, res) => {
  const address = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!address) {
    return res.status(404).json({ success: false, message: "Address not found" });
  }

  res.json({ success: true, message: "Address Deleted Successfully" });
};
