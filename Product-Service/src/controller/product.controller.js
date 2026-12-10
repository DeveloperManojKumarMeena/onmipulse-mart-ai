const productModel = require("../models/product.model")

const addProductFnc = async(req,res)=>{
    const productImages = req.imageData
    const productInfo = req.body

const filterImage = productImages.map((img) => {
    return {
        id: img.fileId,
        url: img.url,
        thumbnail: img.thumbnailUrl
    };
});

    const product =await productModel.create({
        title:productInfo.title,
        description:productInfo.description,
        price:productInfo.price,
        images:filterImage

    })


return res.status(201).json({
    message:"product added sucess in controller",
    product
})
}

const getProductFnc = async(req,res)=>{
    const {q , maxprice, minprice , skip=0,limit=20}= req.query;

    const filter = {}

    if(q){
        filter.$text = {$search : q}
    }

    if(minprice){
        filter['price.amount']= {...filter['price.amount'], $gte : Number(minprice)}
    }

    if(maxprice){
        filter['price.amount']= {...filter['price.amount'], $lte : Number(maxprice)}
    }

    const products = await productModel.find(filter).skip(Number(skip)).limit(Number(limit),20);

    if(!products || products.length === 0){
       return res.status(404).json({
            message: "product not found",
        })
    }

    return res.status(200).json({
        message: "product fetch success",
        products:products
    })
}

const getProductByIdFnc = async(req,res)=>{
    const {id} = req.params;

    const product = await productModel.findById(id);

    if(!product){
        return res.status(402).json({
            message: "product not found"
        })
    }

    return res.status(200).json({
        message:"product fetch success",
        product
    })
}

module.exports={addProductFnc,getProductFnc,getProductByIdFnc}