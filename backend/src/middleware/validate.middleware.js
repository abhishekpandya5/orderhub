import { AppError } from "../utils/AppError.js";

export function validate(schemas) {
  return function (req, res, next) {
    const validated = {};

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source]);

      if (!result.success) {
        const message = result.error.issues
          .map((issue) => {
            const path = issue.path.join(".");

            return path ? `${path}: ${issue.message}` : issue.message;
          })
          .join("; ");

        return next(new AppError(message, 400));
      }

      validated[source] = result.data;
    }

    req.validated = {
      ...req.validated,
      ...validated
    };

    return next();
  };
}
