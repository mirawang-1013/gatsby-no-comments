const agility = require('./src/agility/utils')
const { createRemoteFileNode } = require("gatsby-source-filesystem")



exports.createResolvers = (args) => {

	const { createResolvers, getNode, createNodeId, createNode, createContentDigest, configOptions } = args;

	const resolvers = {
		
		agilityPost: {
			
			sitemapNode: agility.getDynamicPageItemSitemapNode(),

			
			
			
		},

		
		
		
		
		
	}
	createResolvers(resolvers)
}

exports.onCreateNode = async ({
	node,
	actions: { createNode },
	store,
	cache,
	createNodeId,
}) => {

	if (node.properties
		&& node.properties.referenceName.toLowerCase() === `posts`) {
		let field = "image"
		let imageUrl = node.customFields[field]
		if (imageUrl) {
			let fileNode = await createRemoteFileNode({
				url: imageUrl, 
				parentNodeId: node.id, 
				createNode, 
				createNodeId, 
				cache, 
			})
			
			if (fileNode) {
				node.customFields[`${field}LocalImg___NODE`] = fileNode.id
			}
		}
	}
}