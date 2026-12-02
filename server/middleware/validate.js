import { param, validationResult } from "express-validator";

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

export default validate;

export const idParams = (...names) =>
  names.map((name) => param(name).isMongoId().withMessage("Invalid ID"));