import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();

    // Format order items for WhatsApp message
    const itemsList = orderData.items
      .map((item: any) => `${item.quantity}x ${item.name} - GH₵${(item.price * item.quantity).toFixed(2)}`)
      .join('\n');

    // Create WhatsApp message
    const branchInfo = orderData.branchID || orderData.branchName 
      ? `📍 Branch: ${orderData.branchName || orderData.branchID}\n` 
      : '';

    const message = `
🍽️ NEW ORDER RECEIVED!

${branchInfo}👤 Customer: ${orderData.customerName}
📱 Phone: ${orderData.phone}
📍 Location: ${orderData.location}

📋 ORDER DETAILS:
${itemsList}

💰 Total: GH₵${orderData.total.toFixed(2)}
💳 Payment Method: ${orderData.paymentMethod === 'momo' ? 'Mobile Money' : 'Card Payment'}

${orderData.deliveryNotes ? `📝 Notes: ${orderData.deliveryNotes}` : ''}
    `.trim();

    // Option 1: Using Twilio WhatsApp API (Recommended for production)
    // Uncomment and configure when you have Twilio credentials
    /*
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER; // e.g., 'whatsapp:+14155238886'
    const restaurantWhatsAppNumber = process.env.RESTAURANT_WHATSAPP_NUMBER; // e.g., 'whatsapp:+233123456789'

    const twilioResponse = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
        },
        body: new URLSearchParams({
          From: twilioWhatsAppNumber,
          To: restaurantWhatsAppNumber,
          Body: message,
        }),
      }
    );

    if (!twilioResponse.ok) {
      const error = await twilioResponse.text();
      console.error('Twilio error:', error);
      throw new Error('Failed to send WhatsApp message');
    }
    */

    // Option 2: Using WhatsApp Business API
    // Uncomment when you have WhatsApp Business API credentials
    /*
    const whatsappApiUrl = process.env.WHATSAPP_API_URL;
    const whatsappApiToken = process.env.WHATSAPP_API_TOKEN;
    const restaurantPhoneNumber = process.env.RESTAURANT_PHONE_NUMBER;

    const whatsappResponse = await fetch(whatsappApiUrl!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${whatsappApiToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: restaurantPhoneNumber,
        type: 'text',
        text: { body: message },
      }),
    });

    if (!whatsappResponse.ok) {
      throw new Error('Failed to send WhatsApp message');
    }
    */

    // For development: Log the message (remove in production)
    console.log('📱 WhatsApp Order Notification:');
    console.log(message);
    console.log('\n✅ In production, this will be sent via Twilio or WhatsApp Business API');

    return NextResponse.json({ 
      success: true, 
      message: 'Order notification sent successfully',
      // Return the message for debugging in development
      debug: process.env.NODE_ENV === 'development' ? message : undefined,
    });

  } catch (error) {
    console.error('Send order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send order notification' },
      { status: 500 }
    );
  }
}

