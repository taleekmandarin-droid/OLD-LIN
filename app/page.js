import Navbar from '../components/Navbar'
import Link from 'next/link'
import { client } from '../lib/sanity'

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
      inStock,
      featured
    }
  `)
  return products
}

export default async function Home() {
  const products = await getProducts()
  
  // Group products by category
  const pants = products.filter(p => p.category === 'pants')
  const shirts = products.filter(p => p.category === 'shirts')
  const winter = products.filter(p => p.category === 'winter')

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src="/hero.jpeg"
            alt="Hero background"
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Hero Content */}
        <div className="text-center z-10 relative">
          <p className="text-sm tracking-widest text-white mb-4 uppercase drop-shadow-lg">Welcome industry insiders</p>
          <h1 className="text-5xl md:text-7xl font-bold mb-8 text-white drop-shadow-2xl">
            Where Tradition<br />Meets Trend
          </h1>
          <Link 
            href="/shop"
            className="inline-block bg-accent text-white px-8 py-3 text-sm tracking-wider hover:bg-opacity-80 transition"
          >
            SHOP NOW
          </Link>
        </div>
      </section>

      {/* Promo Banner */}
      <div className="bg-accent text-white text-center py-3 text-sm tracking-wider font-medium">
        BUY 2 GET FREE SHIPPING
      </div>

      {/* Pants Collection */}
      {pants.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-8 text-white">PANTS COLLECTION</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {pants.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Shirts Collection */}
      {shirts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-8 text-white">SHIRTS COLLECTION</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {shirts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Winter Collection */}
      {winter.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-8 text-white">WINTER COLLECTION</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {winter.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-xl font-bold mb-4 text-white">FOLLOW US ON</h3>
          <div className="flex justify-center space-x-6 mb-8">
            <a href="#" className="text-gray-300 hover:text-accent transition">Facebook</a>
            <a href="#" className="text-gray-300 hover:text-accent transition">Instagram</a>
            <a href="#" className="text-gray-300 hover:text-accent transition">TikTok</a>
          </div>
          <p className="text-sm text-gray-400">© 2026, Tahroz</p>
        </div>
      </footer>
    </div>
  )
}

function ProductCard({ product }) {
  const imageUrl = product.images?.[0] 
    ? `https://cdn.sanity.io/images/r9hdlbf9/production/${product.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png')}`
    : '/placeholder.jpg'

  return (
    <Link href={`/product/${product.slug.current}`} className="group">
      <div className="aspect-[3/4] bg-gray-800 mb-3 overflow-hidden">
        <img 
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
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
      {!product.inStock && (
        <span className="text-xs text-red-400 font-medium">SOLD OUT</span>
      )}
    </Link>
  )
}