
// extends Error means ApiError inherits from JavaScript's built-in Error class.
class ApiError extends Error {
    constructor( statusCode, message, data = null ) {
        // ApiError extends Error, JavaScript requires super() to run before you use this inside the derived class constructor.
        super(message);
        this.statusCode = statusCode;
        this.status = statusCode >= 500 ? "error" : "fail";
        this.errors = Array.isArray(data) ? data : [];

        // This captures the stack trace (where the error occurred)
        Error.captureStackTrace(this, this.constructor);

    }
}

export default ApiError;


// • 400 Bad Request. The server cannot process the request due to malformed syntax or invalid framing.
// • 401 Unauthorized. Authentication is missing or invalid.
// • 402 Payment Required. Reserved for digital payment systems.
// • 403 Forbidden. The client is authenticated but lacks permission to access the resource.
// • 404 Not Found. The requested resource does not exist on the server.
// • 405 Method Not Allowed. The HTTP method used is not supported for the target resource.
// • 406 Not Acceptable. The server cannot produce a response matching the client's acceptable headers.
// • 407 Proxy Authentication Required. The client must first authenticate itself with a proxy.
// • 408 Request Timeout. The server timed out waiting for the complete request from the client.
// • 409 Conflict. The request conflicts with the current state of the target resource.
// • 410 Gone. The requested resource has been permanently deleted with no forwarding address.


// • 500 Internal Server Error. A generic catch-all message when the server encounters an unexpected condition.
// • 501 Not Implemented. The server does not support the functionality required to fulfill the request.
// • 502 Bad Gateway. A server acting as a gateway or proxy received an invalid response from an upstream server.
// • 503 Service Unavailable. The server is not ready to handle the request, usually due to maintenance or overload.