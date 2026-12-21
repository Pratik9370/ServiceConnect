const getHealth = (_req, res) => {
  return res.status(200).json({
    status: "ok",
    message: "ServiceConnect API is running.",
  });
};

module.exports = { getHealth };
