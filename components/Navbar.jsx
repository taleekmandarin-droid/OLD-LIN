'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useCartStore } from '../store/cartStore'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const items = useCartStore(state => state.items)

  // Update cart count whenever items change
  useEffect(() => {
    const total = items.reduce((sum, item) => sum + item.quantity, 0)
    setCartCount(total)
  }, [items])

  return (
    <nav className="sticky top-0 z-50 bg-[#2f3b2e] border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 relative">
          
          {/* Mobile Menu Button - Absolute LEFT */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-gray-200 absolute left-0"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Logo - CENTERED on mobile, flex start on desktop */}
          <div className="flex-1 flex justify-center md:justify-start">
            <Link href="/" className="text-2xl font-bold tracking-wider text-white">
              T-LIN
            </Link>
          </div>

          {/* Desktop Menu - Hidden on mobile */}
          <div className="hidden md:flex space-x-8 flex-1 justify-center">
            <Link href="/" className="text-sm text-gray-200 hover:text-accent transition">Home</Link>
            <Link href="/shop" className="text-sm text-gray-200 hover:text-accent transition">Our Products</Link>
            <Link href="/about" className="text-sm text-gray-200 hover:text-accent transition">About Us</Link>
            <Link href="/contact" className="text-sm text-gray-200 hover:text-accent transition">Contact Us</Link>
          </div>

          {/* Cart - Absolute RIGHT */}
          <div className="absolute right-0">
            <Link href="/cart" className="text-sm text-gray-200 hover:text-accent transition">
              Cart ({cartCount})
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/" className="block py-2 text-sm text-gray-200 hover:text-accent transition">Home</Link>
            <Link href="/shop" className="block py-2 text-sm text-gray-200 hover:text-accent transition">Our Products</Link>
            <Link href="/about" className="block py-2 text-sm text-gray-200 hover:text-accent transition">About Us</Link>
            <Link href="/contact" className="block py-2 text-sm text-gray-200 hover:text-accent transition">Contact Us</Link>
          </div>
        )}
      </div>
    </nav>
  )
}