'use client'
import { useCartStore } from '../../store/cartStore'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import Link from 'next/link'

export default function CartPage() {
  const router = useRouter()
  const items = useCartStore(state => state.items)
  const removeItem = useCartStore(state => state.removeItem)
  const updateQuantity = useCartStore(state => state.updateQuantity)
  const getTotalPrice = useCartStore(state => state.getTotalPrice)

  const getImageUrl = (product) => {
    if (!product.images?.[0]) return '/placeholder.jpg'
    return `https://cdn.sanity.io/images/r9hdlbf9/production/${product.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png')}`
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl font-bold mb-4 text-white">Your Cart is Empty</h1>
          <p className="text-gray-300 mb-8">Add some products to get started!</p>
          <Link 
            href="/shop"
            className="inline-block bg-accent text-white px-8 py-3 text-sm tracking-wider hover:bg-opacity-80 transition"
          >
            SHOP NOW
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8 text-white">Shopping Cart</h1>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="md:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={`${item._id}-${item.size}`} className="bg-gray-800 p-4 rounded-lg flex gap-4">
                {/* Product Image */}
                <div className="w-24 h-32 bg-gray-700 flex-shrink-0">
                  <img 
                    src={getImageUrl(item)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Product Info */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-400 mb-2">Size: {item.size.toUpperCase()}</p>
                  <p className="text-accent font-semibold">
                    LE {item.salePrice || item.price}
                  </p>
                </div>
                
                {/* Quantity Controls */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removeItem(item._id, item.size)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Remove
                  </button>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.size, item.quantity - 1)}
                      className="w-8 h-8 border border-gray-600 text-gray-200 hover:border-accent"
                    >
                      -
                    </button>
                    <span className="text-white w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.size, item.quantity + 1)}
                      className="w-8 h-8 border border-gray-600 text-gray-200 hover:border-accent"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Order Summary */}
          <div className="bg-gray-800 p-6 rounded-lg h-fit">
            <h2 className="text-xl font-bold mb-4 text-white">Order Summary</h2>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>LE {getTotalPrice()}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            
            <div className="border-t border-gray-700 pt-4 mb-6">
              <div className="flex justify-between text-xl font-bold text-white">
                <span>Total</span>
                <span>LE {getTotalPrice()}</span>
              </div>
            </div>
            
            <button 
              onClick={() => router.push('/checkout')}
              className="w-full bg-accent text-white py-3 font-semibold hover:bg-opacity-80 transition mb-3"
            >
              PROCEED TO CHECKOUT
            </button>
            
            <Link 
              href="/shop"
              className="block text-center text-sm text-gray-400 hover:text-accent transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}