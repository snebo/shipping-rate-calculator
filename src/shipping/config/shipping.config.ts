import * as Joi from 'joi';

// UPS credentials are only needed when the mock is off.
const unlessMock = (schema: Joi.StringSchema) =>
  schema.when('UPS_MOCK', { is: true, otherwise: Joi.required() });

export const shippingEnvSchema = Joi.object({
  UPS_MOCK: Joi.boolean().default(false),
  UPS_CLIENT_ID: unlessMock(Joi.string()),
  UPS_CLIENT_SECRET: unlessMock(Joi.string()),
  UPS_OAUTH_TOKEN_URL: unlessMock(Joi.string().uri()),
  UPS_RATING_URL: unlessMock(Joi.string().uri()),
  UPS_HTTP_TIMEOUT_MS: Joi.number().integer().min(100).default(5000),
  UPS_TOKEN_SKEW_SECONDS: Joi.number().integer().min(0).default(30),
});
