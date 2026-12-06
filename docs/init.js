SwaggerUIBundle({
  dom_id: '#swagger-ui',
  url: '/docs/openapi.json',
  supportedSubmitMethods: [],
  validatorUrl: null,
  persistAuthorization: false,
  queryConfigEnabled: false,
  plugins: [() => ({ wrapComponents: {
    authorizeBtn: () => () => null,
    authorizeOperationBtn: () => () => null
  } })]
});
