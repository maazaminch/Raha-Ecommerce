class ApiResponse {
  constructor(statusCode, data, message = 'Success', meta) {
    this.statusCode = statusCode
    this.data = data
    this.message = message

    if (meta !== undefined) {
      this.meta = meta
    }
  }
}

export default ApiResponse