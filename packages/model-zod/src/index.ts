import { IModel, IModelAttributes, IModelValidation } from "@sprig/model";
import * as zod from "zod";

/** Creates model validation that uses a zod schema to validate its attributes. */
export function createValidation<TAttributes extends IModelAttributes, TModel extends IModel<TAttributes>>(schema: zod.ZodType<TAttributes>): IModelValidation<TAttributes, TModel> {
    return {
        validateAttribute: (model, attribute) => {
            const message = getFirstErrorMessages(schema, model).get(attribute);
            if (message) {
                model.setErrorMessage(attribute, message);
            }
        },
        validateModel: model => {
            getFirstErrorMessages(schema, model).forEach((message, attribute) => model.setErrorMessage(attribute, message));
        }
    };
}

function getFirstErrorMessages<TAttributes extends IModelAttributes>(schema: zod.ZodType<TAttributes>, model: IModel<TAttributes>): Map<keyof TAttributes, string> {
    const messages = new Map<keyof TAttributes, string>();
    const result = schema.safeParse(model);

    if (!result.success) {
        for (const issue of result.error.issues) {
            if (issue.path.length > 0) {
                const attribute = <keyof TAttributes>issue.path[0];
                if (!messages.has(attribute)) {
                    messages.set(attribute, issue.message);
                }
            }
        }
    }

    return messages;
}