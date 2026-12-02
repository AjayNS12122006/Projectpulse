// Rejects input that contains MongoDB operators such as {"$ne": ""}
const hasOperator = (value) => {
  if (Array.isArray(value)) return value.some(hasOperator);
  if (value && typeof value === "object") {
    return Object.keys(value).some((key) => key.startsWith("$") || hasOperator(value[key]));
  }
  return false;
};

const sanitize = (req, res, next) => {
  if (hasOperator(req.body) || hasOperator(req.query) || hasOperator(req.params)) {
    return res.status(400).json({ message: "Invalid input" });
  }
  next();
};

export default sanitize;