const { tool } = require('@langchain/core/tools');
const { default: axios } = require('axios');
const z = require('zod');


const searchProduct = tool(async ({ query, token }) => {
    const response = await axios.get(`http://localhost:3001/api/products?q=${data.query}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }
    )
    return JSON.stringify(response.data)
}, {
    name: "searchProduct",
    description: "search for products based on a query",
    inputSchema: z.object({
        query: z.string().describe("The search query for products")
    })
})

const addProductToCart = tool(async({productId,qty = 1,token})=>{
    const response = await axios.post(`http://localhost:3002/api/addToCart`,{
        productId,qty
    },{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })
    return JSON.stringify(response.data)
},{
    name:"addProductToCart",
    description:"Add a product to the shopping Cart",
    inputSchema: z.object({
        produciId:z.string().describe("The id of the Product to add to the cart"),
        qty: z.number().describe("The quantit of the product to add to the cart").default(1)
    })
})

module.exports={addProductToCart,searchProduct}