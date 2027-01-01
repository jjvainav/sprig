import { IModel, IModelAttributes, IModelValidation } from "@sprig/model";

/** The part of a zod schema that this package uses, so a schema from any zod release is accepted. */
export interface IZodSchema<T> {
    safeParse(data: unknown): { success: true, data: T } | { success: false, error: { issues: { message: string, path: PropertyKey[] }[] } };
}

/** Creates model validation that uses a zod schema to validate its attributes. */
export function createValidation<TAttributes extends IModelAttributes, TModel extends IModel<TAttributes>>(schema: IZodSchema<TAttributes>): IModelValidation<TAttributes, TModel> {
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

function getFirstErrorMessages<TAttributes extends IModelAttributes>(schema: IZodSchema<TAttributes>, model: IModel<TAttributes>): Map<keyof TAttributes, string> {
    const messages = new Map<keyof TAttributes, string>();
    const result = schema.safeParse(model);

    if (!result.success) {
        for (const { message, path } of result.error.issues) {
            if (path.length) {
                const attribute = <keyof TAttributes>path[0];
                if (!messages.has(attribute)) {
                    messages.set(attribute, message);
                }
            }
        }
    }

    return messages;
}