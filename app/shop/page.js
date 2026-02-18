import Navbar from '../../components/Navbar'
import Link from 'next/link'
import { client } from '../../lib/sanity'

async function getProducts() {
  const products = await client.fetch(`
    *[_type == "product"] | order(_createdAt desc) {
      _id,
      name,
      slug,
      price,
      salePrice,
      category,
      images,
      inStock
    }
  `)
  return products
}

export default async function Shop() {
  const products = await getProducts()

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8 text-white">All Products</h1>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product }) {
  const imageUrl = product.images?.[0] 
    ? `https://cdn.sanity.io/images/r9hdlbf9/production/${product.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png')}`
    : '/placeholder.jpg'

  return (
    <Link href={`/product/${product.slug.current}`} className="group">
      <div className="aspect-[3/4] bg-gray-800 mb-3 overflow-hidden relative">
        <img 
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        {!product.inStock && (
          <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1">
            SOLD OUT
          </div>
        )}
        {product.salePrice && (
          <div className="absolute top-2 left-2 bg-accent text-white text-xs px-2 py-1">
            SALE
          </div>
        )}
      </div>
      <h3 className="font-medium mb-1 text-white">{product.name}</h3>
      <p className="text-sm text-gray-300">
        {product.salePrice ? (
          <>
            <span className="line-through mr-2">LE {product.price}</span>
            <span className="text-accent font-semibold">LE {product.salePrice}</span>
          </>
        ) : (
          `LE ${product.price}`
        )}
      </p>
    </Link>
  )
}