const { fetchGraphql } = require("./test-utils/graphql")

describe(`plugin options`, () => {
  test(`Type.exclude option removes types from the schema`, async () => {
    const result = await fetchGraphql({
      url: `http://localhost:8000/___graphql`,
      query:  `
        {
          __schema {
            types {
              name
            }
          }
        }
      `,
    })

    const excludedTypes = [
      `ActionMonitorAction`,
      `UserToActionMonitorActionConnection`,
      `Plugin`,
      `Theme`,
    ]

    
    
    excludedTypes.forEach(typeName => {
      expect(
        !!result.data.__schema.types.find(type => type.name === `Wp${typeName}`)
      ).toBe(false)
    })
  })

  test(`Type.excludeFieldNames removes fields from the schema on types by field names`, async () => {
    const excludeFieldsOnTypesGroups = [
      {
        typeName: `Page`,
        fieldNames: [`enclosure`],
      },
      {
        typeName: `User`,
        fieldNames: [`extraCapabilities`, `capKey`, `email`, `registeredDate`],
      },
    ]

    const query = `
        {
          ${excludeFieldsOnTypesGroups
            .map(
              group => `
                ${group.typeName}: __type(name: "Wp${group.typeName}") {
                  fields {
                    name
                  }
                }
              `
            )
            .join(` `)}
        }
      `

    const result = await fetchGraphql({
      url: `http://localhost:8000/___graphql`,
      query,
    })

    
    excludeFieldsOnTypesGroups.forEach(excludeGroup => {
      
      const typeInSchema = result.data[excludeGroup.typeName]

      
      excludeGroup.fieldNames.forEach(fieldName => {
        
        
        const fieldNameExistsOnType = !!typeInSchema.fields
          .map(field => field.name)
          .includes(fieldName)

        expect(fieldNameExistsOnType).toBe(false)
      })
    })
  })

  
  
  
  
  
  
  
  
  
  
  

  
  
  
  
  
  
  
  

  

  
  
  

  
  
  

  
  

  
  
  
  
  
  
  
  
  
  
  
  
  
  

  
  
  
  
  

  test(`Type.limit option works when set to 1`, async () => {
    const result = await fetchGraphql({
      url: `http://localhost:8000/___graphql`,
      query:  `
        {
          allWpTypeLimitTest {
            totalCount
          }
        }
      `,
    })

    expect(result.data.allWpTypeLimitTest.totalCount).toEqual(1)
  })

  test(`Type.limit option works when set to 0`, async () => {
    const result = await fetchGraphql({
      url: `http://localhost:8000/___graphql`,
      query:  `
        {
          allWpTypeLimit0Test {
            totalCount
          }
        }
      `,
    })

    expect(result.data.allWpTypeLimit0Test.totalCount).toEqual(0)
  })
})
