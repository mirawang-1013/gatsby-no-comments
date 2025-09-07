const SOURCE_PLUGIN_NAME = `source-and-transformers-child-nodes/source-changed/gatsby-source`
const TRANSFORMER_PLUGIN_NAME = `source-and-transformers-child-nodes/source-changed/gatsby-transformer`
const plugins = [SOURCE_PLUGIN_NAME, TRANSFORMER_PLUGIN_NAME]


const config = [
  {
    runs: [1, 2],
    plugins,
  },
]

const nodesTest = ({
  postBuildStateFromFirstRun,
  preBootstrapStateFromSecondRun,
  postBuildStateFromSecondRun,
  compareState,
}) => {
  
  
  {
    const diff = compareState(
      postBuildStateFromFirstRun,
      preBootstrapStateFromSecondRun
    )

    expect(diff.dirtyIds).toEqual([
      `parent_parentChangeForTransformer`,
      `parent_parentChangeForTransformer >>> Child`,
    ])

    expect(
      diff.deletions[`parent_parentChangeForTransformer >>> Child`]
    ).toBeTruthy()
    expect(diff.deletions[`parent_parentChangeForTransformer`]).toBeTruthy()
  }

  
  {
    const diff = compareState(
      postBuildStateFromFirstRun,
      postBuildStateFromSecondRun
    )

    expect(diff.dirtyIds).toEqual([
      `parent_parentChangeForTransformer`,
      `parent_parentChangeForTransformer >>> Child`,
    ])

    expect(diff.changes[`parent_parentChangeForTransformer`].diff)
      .toMatchInlineSnapshot(`
      "  Object {
      +   \\"bar\\": \\"run-2\\",
          \\"children\\": Array [
            \\"parent_parentChangeForTransformer >>> Child\\",
          ],
      -   \\"foo\\": \\"run-1\\",
          \\"id\\": \\"parent_parentChangeForTransformer\\",
          \\"internal\\": Object {
      -     \\"contentDigest\\": \\"dc3d69faa290879f166b8cf2a459e123\\",
      +     \\"contentDigest\\": \\"5b2b719234b7823a8a7743409714b7a7\\",
            \\"owner\\": \\"source-and-transformers-child-nodes/source-changed/gatsby-source\\",
            \\"type\\": \\"Parent_ParentChangeForTransformer\\",
          },
          \\"parent\\": null,
        }"
    `)
    expect(diff.changes[`parent_parentChangeForTransformer >>> Child`].diff)
      .toMatchInlineSnapshot(`
      "  Object {
      -   \\"bar\\": undefined,
      +   \\"bar\\": \\"run-2\\",
          \\"children\\": Array [],
      -   \\"foo\\": \\"run-1\\",
      +   \\"foo\\": undefined,
          \\"id\\": \\"parent_parentChangeForTransformer >>> Child\\",
          \\"internal\\": Object {
      -     \\"contentDigest\\": \\"7ec9e8b4f83ebca01990608f961b1a5d\\",
      +     \\"contentDigest\\": \\"4cecf7ebaf0c19b22eef8835c725c2e0\\",
            \\"owner\\": \\"source-and-transformers-child-nodes/source-changed/gatsby-transformer\\",
            \\"type\\": \\"ChildOfParent_ParentChangeForTransformer\\",
          },
          \\"parent\\": \\"parent_parentChangeForTransformer\\",
        }"
    `)
  }
}

const graphql = require(`lodash/head`)

const queriesFixtures = [
  {
    runs: [1],
    type: `data`,
    query: graphql`
      {
        allParentParentChangeForTransformer {
          nodes {
            id
            foo
            childChildOfParentParentChangeForTransformer {
              id
              foo
            }
          }
        }
      }
    `,
  },
  {
    runs: [2],
    type: `data`,
    query: graphql`
      {
        allParentParentChangeForTransformer {
          nodes {
            id
            bar
            childChildOfParentParentChangeForTransformer {
              id
              bar
            }
          }
        }
      }
    `,
  },
  {
    runs: [1, 2],
    type: `types`,
    query: graphql`
      {
        typeinfoParent: __type(name: "Parent_ParentChangeForTransformer") {
          fields {
            name
          }
        }

        typeinfoChild: __type(
          name: "ChildOfParent_ParentChangeForTransformer"
        ) {
          fields {
            name
          }
        }
      }
    `,
  },
]

const queriesTest = ({ typesDiff, dataDiff }) => {
  
  expect(typesDiff).toMatchInlineSnapshot(`
    "  Object {
        \\"typeinfoChild\\": Object {
          \\"fields\\": Array [
            Object {
    -         \\"name\\": \\"children\\",
    +         \\"name\\": \\"bar\\",
            },
            Object {
    -         \\"name\\": \\"foo\\",
    +         \\"name\\": \\"children\\",
            },
            Object {
              \\"name\\": \\"id\\",
            },
            Object {
              \\"name\\": \\"internal\\",
            },
            Object {
              \\"name\\": \\"parent\\",
            },
          ],
        },
        \\"typeinfoParent\\": Object {
          \\"fields\\": Array [
    +       Object {
    +         \\"name\\": \\"bar\\",
    +       },
            Object {
              \\"name\\": \\"childChildOfParentParentChangeForTransformer\\",
            },
            Object {
              \\"name\\": \\"children\\",
            },
            Object {
              \\"name\\": \\"childrenChildOfParentParentChangeForTransformer\\",
    -       },
    -       Object {
    -         \\"name\\": \\"foo\\",
            },
            Object {
              \\"name\\": \\"id\\",
            },
            Object {
              \\"name\\": \\"internal\\",
            },
            Object {
              \\"name\\": \\"parent\\",
            },
          ],
        },
      }"
  `)

  
  expect(dataDiff).toMatchInlineSnapshot(`
    "  Object {
        \\"allParentParentChangeForTransformer\\": Object {
          \\"nodes\\": Array [
            Object {
    +         \\"bar\\": \\"run-2\\",
              \\"childChildOfParentParentChangeForTransformer\\": Object {
    -           \\"foo\\": \\"run-1\\",
    +           \\"bar\\": \\"run-2\\",
                \\"id\\": \\"parent_parentChangeForTransformer >>> Child\\",
              },
    -         \\"foo\\": \\"run-1\\",
              \\"id\\": \\"parent_parentChangeForTransformer\\",
            },
          ],
        },
      }"
  `)
}

module.exports = {
  config,
  queriesFixtures,
  queriesTest,
  plugins,
  nodesTest,
}
