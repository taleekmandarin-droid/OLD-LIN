import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request) {
  try {
    const { orderData, items, total } = await request.json()

    const orderNumber = `ORD-${Date.now()}`

    // Email to admin
    const adminEmailHtml = `
      <h2>New Order Received! 🎉</h2>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      
      <h3>Customer Details:</h3>
      <ul>
        <li><strong>Name:</strong> ${orderData.firstName} ${orderData.lastName}</li>
        <li><strong>Email:</strong> ${orderData.email}</li>
        <li><strong>Phone:</strong> ${orderData.phone}</li>
        <li><strong>Address:</strong> ${orderData.address}, ${orderData.city}, ${orderData.governorate}</li>
        ${orderData.notes ? `<li><strong>Notes:</strong> ${orderData.notes}</li>` : ''}
      </ul>

      <h3>Order Items:</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Product</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Size</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: center;">Qty</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${item.size.toUpperCase()}</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">LE ${(item.salePrice || item.price) * item.quantity}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h3>Order Summary:</h3>
      <ul>
        <li><strong>Subtotal:</strong> LE ${total.subtotal}</li>
        <li><strong>Shipping:</strong> LE ${total.shipping}</li>
        <li><strong>Total:</strong> LE ${total.total}</li>
        <li><strong>Payment Method:</strong> ${total.paymentMethod}</li>
      </ul>
    `

    await resend.emails.send({
      from: 'T-lin Orders <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL,
      subject: `New Order ${orderNumber} - LE ${total.total}`,
      html: adminEmailHtml,
    })

    // Generate WhatsApp message
    const paymentText = total.paymentMethod
    const whatsappMessage = `🛍️ *Order Confirmation - T-lin*

*Order Number:* ${orderNumber}

*Customer Details:*
Name: ${orderData.firstName} ${orderData.lastName}
Phone: ${orderData.phone}
Email: ${orderData.email}

*Delivery Address:*
${orderData.address}
${orderData.city}, ${orderData.governorate}

*Order Items:*
${items.map(item => `• ${item.name} (${item.size.toUpperCase()}) x${item.quantity} - LE ${(item.salePrice || item.price) * item.quantity}`).join('\n')}

*Order Summary:*
Subtotal: LE ${total.subtotal}
Shipping: LE ${total.shipping}
*Total: LE ${total.total}*

*Payment Method:* ${paymentText}

Thank you for your order! We'll contact you shortly to confirm delivery. 🙏`

    return NextResponse.json({ 
      success: true, 
      orderNumber,
      whatsappMessage
    })
  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}