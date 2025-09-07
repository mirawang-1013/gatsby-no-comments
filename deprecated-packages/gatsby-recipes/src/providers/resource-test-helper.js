import resourceSchema from "./resource-schema"
const Joi = require(`@hapi/joi`)

module.exports = async ({
  resourceModule: resource,
  context,
  resourceName,
  initialObject,
  partialUpdate,
}) => {
  
  const createPlan = await resource.plan(context, initialObject)
  expect(createPlan).toBeTruthy()

  expect(createPlan).toMatchSnapshot(`${resourceName} create plan`)

  
  const createResponse = await resource.create(context, initialObject)
  const validateResult = Joi.validate(createResponse, {
    ...resource.schema,
    ...resourceSchema,
  })
  expect(validateResult.error).toBeNull()
  expect(createResponse).toMatchSnapshot(`${resourceName} create`)

  
  const readResponse = await resource.read(context, createResponse.id)
  expect(readResponse).toEqual(createResponse)

  
  const updatedResource = { ...readResponse, ...partialUpdate }
  const updatePlan = await resource.plan(context, updatedResource)
  expect(updatePlan).toMatchSnapshot(`${resourceName} update plan`)

  const updateResponse = await resource.update(context, updatedResource)
  expect(updateResponse).toMatchSnapshot(`${resourceName} update`)

  
  
  const destroyReponse = await resource.destroy(context, updateResponse)
  expect(destroyReponse).toMatchSnapshot(`${resourceName} destroy`)

  
  const postDestroyReadResponse = await resource.read(
    context,
    createResponse.id
  )
  expect(postDestroyReadResponse).toBeUndefined()
}
