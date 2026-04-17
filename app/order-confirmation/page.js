'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'

export default function OrderConfirmation() {
  const router = useRouter()
  const [orderData, setOrderData] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const data = localStorage.getItem('lastOrder')
    if (data) {
      setOrderData(JSON.parse(data))
    } else {
      router.push('/')
    }
  }, [router])

  const copyToClipboard = () => {
    navigator.clipboard.writeText(orderData.whatsappMessage)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const openWhatsApp = () => {
    const message = encodeURIComponent(orderData.whatsappMessage)
    const url = `https://wa.me/${orderData.customerPhone}?text=${message}`
    window.open(url, '_blank')
  }

  if (!orderData) return null

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <div className="text-green-500 text-6xl mb-4">✓</div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Order Confirmed!</h1>
          <p className="text-xl text-gray-600 mb-6">Order #{orderData.orderNumber}</p>
          
          <div className="bg-gray-50 p-4 rounded mb-6">
            <p className="text-gray-700 mb-2">Total: <strong>LE {orderData.total}</strong></p>
            <p className="text-sm text-gray-600">An email has been sent to you with order details.</p>
          </div>

          <div className="border-t border-gray-200 pt-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Send Order Details to Customer</h2>
            <p className="text-sm text-gray-600 mb-4">Copy the message below and send it via WhatsApp:</p>
            
            <div className="bg-gray-100 p-4 rounded text-left mb-4 max-h-64 overflow-y-auto">
              <pre className="text-sm whitespace-pre-wrap font-mono">{orderData.whatsappMessage}</pre>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={copyToClipboard}
                className="bg-gray-600 text-white px-6 py-3 rounded hover:bg-gray-700 transition"
              >
                {copied ? '✓ Copied!' : 'Copy Message'}
              </button>
              <button
                onClick={openWhatsApp}
                className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 transition"
              >
                Open WhatsApp
              </button>
            </div>
          </div>

          <button
            onClick={() => router.push('/')}
            className="text-accent hover:underline"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}   