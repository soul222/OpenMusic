const InvariantError = require('../exceptions/InvariantError');

class PayloadTooLargeError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 413;
    this.name = 'PayloadTooLargeError';
  }
}

class UploadValidationService {
  static validateImageUpload(file, maxSize = 512000) {
    if (!file) {
      throw new InvariantError('File cover is required');
    }

    if (file._data && file._data.length > maxSize) {
      throw new PayloadTooLargeError('Payload content length greater than maximum allowed: 512000');
    }

    const allowedTypes = [
      'image/apng',
      'image/avif', 
      'image/gif',
      'image/jpeg',
      'image/png',
      'image/svg+xml',
      'image/webp'
    ];

    const contentType = file.hapi && file.hapi.headers ? file.hapi.headers['content-type'] : null;
    
    if (!contentType || !allowedTypes.includes(contentType)) {
      throw new InvariantError('Only image files are allowed');
    }

    return true;
  }
}

module.exports = UploadValidationService;