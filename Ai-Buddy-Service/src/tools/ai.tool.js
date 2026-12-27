const { tool } = require('@langchain/core/tools');
const { default: axios } = require('axios');
const z = require('zod');

const searchProduct = tool(
    async ({ query }, config) => {
        try {
            const token = config?.configurable?.token; 
            const response = await axios.get(
                `http://localhost:3001/api/products?q=${encodeURIComponent(query)}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            return JSON.stringify(response.data);
        } catch (error) {
            return `Error searching products: ${error.response?.data?.message || error.message}`;
        }
    },
    {
        name: "searchProduct",
        description: "Search for products based on a query",
        schema: z.object({
            query: z.string().describe("The search query for products"),
        }),
    }
);

const addProductToCart = tool(
    async ({ productId, qty = 1 }, config) => {
        console.log("tools cart node called")
        try {
            const token = config?.configurable?.token;
            const response = await axios.post(
                `http://localhost:3002/api/addToCart`,
                { productId, qty },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            return JSON.stringify(response.data);
        } catch (error) {
            return `Error adding product to cart: ${error.response?.data?.message || error.message}`;
        }
    },
    {
        name: "addProductToCart",
        description: "Add a product to the shopping cart",
        schema: z.object({
            productId: z.string().describe("The ID of the product to add to the cart"),
            qty: z.number().describe("The quantity of the product to add to the cart").default(1),
        }),
    }
);

module.exports = { addProductToCart, searchProduct };