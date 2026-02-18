'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Navbar from '../../../components/Navbar'
import Link from 'next/link'
import { client } from '../../../lib/sanity'
import { useCartStore } from '../../../store/cartStore'

export default function ProductPage() {
  const params = useParams()
  const [product, setProduct] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  
  const addToCartStore = useCartStore(state => state.addItem)

  useEffect(() => {
    async function fetchProduct() {
      const data = await client.fetch(`
        *[_type == "product" && slug.current == $slug][0] {
          _id,
          name,
          slug,
          price,
          salePrice,
          category,
          images,
          sizes,
          description,
          inStock
        }
      `, { slug: params.slug })
      setProduct(data)
    }
    fetchProduct()
  }, [params.slug])

  if (!product) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-white text-xl">Loading...</p>
        </div>
      </div>
    )
  }

  const getImageUrl = (image) => {
    if (!image) return '/placeholder.jpg'
    return `https://cdn.sanity.io/images/r9hdlbf9/production/${image.asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png')}`
  }

  const addToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    addToCartStore(product, selectedSize, quantity)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 2000)
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-16">
        <Link href="/shop" className="text-sm text-gray-300 hover:text-accent mb-8 inline-block">
          ← Back to Shop
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            {/* Main Image */}
            <div className="aspect-[3/4] bg-gray-800 mb-4 overflow-hidden">
              <img 
                src={getImageUrl(product.images?.[selectedImage])}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Image Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gray-800 overflow-hidden border-2 ${
                      selectedImage === index ? 'border-accent' : 'border-transparent'
                    }`}
                  >
                    <img 
                      src={getImageUrl(image)}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-4xl font-bold mb-4 text-white">{product.name}</h1>
            
            <div className="text-2xl font-semibold mb-6">
              {product.salePrice ? (
                <>
                  <span className="line-through text-gray-400 mr-3">LE {product.price}</span>
                  <span className="text-accent">LE {product.salePrice}</span>
                </>
              ) : (
                <span className="text-white">LE {product.price}</span>
              )}
            </div>

            {product.description && (
              <p className="text-gray-300 mb-6 leading-relaxed">{product.description}</p>
            )}

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2 text-gray-200">Select Size</label>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border transition ${
                        selectedSize === size 
                          ? 'border-accent bg-accent text-white' 
                          : 'border-gray-600 text-gray-300 hover:border-accent'
                      }`}
                    >
                      {size.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-gray-200">Quantity</label>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 border border-gray-600 text-gray-200 hover:border-accent transition"
                >
                  -
                </button>
                <span className="px-4 text-white">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1 border border-gray-600 text-gray-200 hover:border-accent transition"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              onClick={addToCart}
              disabled={!product.inStock}
              className={`w-full py-4 text-white font-semibold transition ${
                product.inStock 
                  ? 'bg-accent hover:bg-opacity-80' 
                  : 'bg-gray-600 cursor-not-allowed'
              }`}
            >
              {product.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
            </button>

            {/* Success Message */}
            {showSuccess && (
              <div className="mt-4 p-3 bg-green-600 text-white text-center rounded">
                ✓ Added to cart!
              </div>
            )}

            {/* Stock Status */}
            {product.inStock && !showSuccess && (
              <p className="text-sm text-green-400 mt-4">✓ In Stock</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}