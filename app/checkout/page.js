'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { useCartStore } from '../../store/cartStore'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore(state => state.items)
  const getTotalPrice = useCartStore(state => state.getTotalPrice)
  const clearCart = useCartStore(state => state.clearCart)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    governorate: '',
    postalCode: '',
    notes: ''
  })

  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [shipping, setShipping] = useState(50) // Default shipping fee

  const egyptGovernorates = [
    'Cairo',
    'Giza',
    'Alexandria',
    'Dakahlia',
    'Red Sea',
    'Beheira',
    'Fayoum',
    'Gharbia',
    'Ismailia',
    'Menofia',
    'Minya',
    'Qaliubiya',
    'New Valley',
    'Suez',
    'Aswan',
    'Assiut',
    'Beni Suef',
    'Port Said',
    'Damietta',
    'Sharkia',
    'South Sinai',
    'Kafr El Sheikh',
    'Matrouh',
    'Luxor',
    'Qena',
    'North Sinai',
    'Sohag'
  ]

  const getImageUrl = (product) => {
    if (!product.images?.[0]) return '/placeholder.jpg'
    return `https://cdn.sanity.io/images/r9hdlbf9/production/${product.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png')}`
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
  e.preventDefault()
  
  // Basic validation
  if (!formData.firstName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.governorate) {
    alert('Please fill in all required fields')
    return
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(formData.email)) {
    alert('Please enter a valid email address')
    return
  }

  // Validate phone (Egyptian format)
  const phoneRegex = /^01[0-9]{9}$/
  if (!phoneRegex.test(formData.phone)) {
    alert('Please enter a valid Egyptian phone number (e.g., 01XXXXXXXXX)')
    return
  }

  try {
    // Send order email
    const response = await fetch('/api/send-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderData: formData,
        items: items,
        total: {
          subtotal: getTotalPrice(),
          shipping: shipping,
          total: getTotalPrice() + shipping,
          paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : 
                        paymentMethod === 'card' ? 'Credit/Debit Card' :
                        paymentMethod === 'instapay' ? 'InstaPay' : 'Vodafone Cash'
        }
      })
    })

    const data = await response.json()

    if (data.success) {
      // Store order info and WhatsApp message in localStorage for confirmation page
      localStorage.setItem('lastOrder', JSON.stringify({
        orderNumber: data.orderNumber,
        whatsappMessage: data.whatsappMessage,
        customerPhone: formData.phone,
        total: getTotalPrice() + shipping
      }))

      clearCart()
      router.push('/order-confirmation')
    } else {
      alert('Failed to process order. Please try again.')
    }
  } catch (error) {
    console.error('Error:', error)
    alert('Failed to process order. Please try again.')
  }
}

  if (items.length === 0) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl font-bold mb-4 text-white">Your cart is empty</h1>
          <button 
            onClick={() => router.push('/shop')}
            className="bg-accent text-white px-8 py-3 hover:bg-opacity-80 transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-white">Checkout</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left - Form */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold mb-6 text-gray-900">Delivery Information</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              {/* Contact Fields */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="01XXXXXXXXX"
                  className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                />
              </div>

              {/* Address Fields */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Street Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Building number, street name, apartment"
                  className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Governorate *</label>
                  <select
                    name="governorate"
                    value={formData.governorate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none"
                  >
                    <option value="">Select Governorate</option>
                    {egyptGovernorates.sort().map(gov => (
                      <option key={gov} value={gov}>{gov}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Order Notes (Optional)</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Any special delivery instructions?"
                  className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-900 rounded focus:border-accent focus:outline-none resize-none"
                />
              </div>

              {/* Payment Method */}
              <div className="bg-gray-50 p-4 rounded border border-gray-300">
                <h3 className="font-medium mb-3 text-gray-900">Payment Method *</h3>
                
                <div className="space-y-3">
                  {/* Cash on Delivery */}
                  <label className="flex items-start gap-3 cursor-pointer p-3 border border-gray-300 rounded hover:border-accent transition">
                    <input 
                      type="radio" 
                      name="payment" 
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">Cash on Delivery</div>
                      <div className="text-sm text-gray-600">Pay when you receive your order</div>
                    </div>
                  </label>

                  {/* Credit/Debit Card */}
                  <label className="flex items-start gap-3 cursor-pointer p-3 border border-gray-300 rounded hover:border-accent transition">
                    <input 
                      type="radio" 
                      name="payment" 
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">Credit/Debit Card</div>
                      <div className="text-sm text-gray-600">Visa, Mastercard, Meeza</div>
                    </div>
                  </label>

                  {/* InstaPay */}
                  <label className="flex items-start gap-3 cursor-pointer p-3 border border-gray-300 rounded hover:border-accent transition">
                    <input 
                      type="radio" 
                      name="payment" 
                      value="instapay"
                      checked={paymentMethod === 'instapay'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">InstaPay</div>
                      <div className="text-sm text-gray-600">Instant bank transfer</div>
                    </div>
                  </label>

                  {/* Vodafone Cash */}
                  <label className="flex items-start gap-3 cursor-pointer p-3 border border-gray-300 rounded hover:border-accent transition">
                    <input 
                      type="radio" 
                      name="payment" 
                      value="vodafone"
                      checked={paymentMethod === 'vodafone'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">Vodafone Cash</div>
                      <div className="text-sm text-gray-600">Mobile wallet payment</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-accent text-white py-4 font-semibold hover:bg-opacity-80 transition rounded"
              >
                PLACE ORDER
              </button>
            </form>
          </div>

          {/* Right - Order Summary */}
          <div>
            <div className="bg-white p-6 rounded-lg shadow-lg sticky top-24">
              <h2 className="text-xl font-bold mb-6 text-gray-900">Order Summary</h2>
              
              {/* Items */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={`${item._id}-${item.size}`} className="flex gap-4">
                    <div className="w-20 h-24 bg-gray-200 flex-shrink-0 rounded overflow-hidden">
                      <img 
                        src={getImageUrl(item)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-600">Size: {item.size.toUpperCase()}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      <p className="text-accent font-semibold">LE {(item.salePrice || item.price) * item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-300 pt-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>LE {getTotalPrice()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>LE {shipping}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 border-t border-gray-300 pt-2">
                  <span>Total</span>
                  <span>LE {getTotalPrice() + shipping}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}