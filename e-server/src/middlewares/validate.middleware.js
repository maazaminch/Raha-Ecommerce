import ApiError from "../utils/apiError.js";

const requestSources = ["body", "params", "query", "headers"];

// req.query is defined as a read-only getter on the request object's prototype, rather than a regular writable property.
const setRequestSource = (req, source, value) => {
  Object.defineProperty(req, source, {
    configurable: true,
    enumerable: true,
    writable: true,
    value,
  });
};


const validate = (schemas) => (req, res, next) => {
    const parsedSources = {};
    const errors = [];

    for (const source of requestSources) {
        const schema = schemas[source];
        if (!schema) {
            continue;
        }

        const result = schema.safeParse(req[source]);
        if (result.success) {
            parsedSources[source] =
                source === "headers"
                    ? { ...req.headers, ...result.data }
                    : result.data;
            continue;
        }

        errors.push(
            ...result.error.issues.map(({ path, message }) => ({
                field: [source, ...path].join("."),
                message,
            }))
        );
    }

    if (errors.length > 0) {
        return next(new ApiError(400, "Invalid request", errors));
    }

    for (const [source, value] of Object.entries(parsedSources)) {
        setRequestSource(req, source, value);
    }

    return next();
};

export default validate;
