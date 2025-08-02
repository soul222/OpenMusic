const Joi = require("joi");

const ImageHeadersSchema = Joi.object({
  "content-type": Joi.string()
    .valid(
      "image/apng",
      "image/avif",
      "image/gif",
      "image/jpeg",
      "image/png",
      "image/svg+xml",
      "image/webp"
    )
    .required()
    .messages({
      "any.only": "Only image files are allowed",
      "any.required": "Content-type header is required",
    }),
}).unknown();

module.exports = { ImageHeadersSchema };
