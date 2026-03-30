const { MongoClient } = require('mongodb');
const fs = require("fs");
const path = require("path"); 

function loadEnv() {
  const envPath = path.join(__dirname, ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("ERROR: .env.local not found at", path.resolve(envPath));
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, "utf8");
  const env = {};
  content.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        const unquoted = val.replace(/^["']|["']$/g, "");
        env[key] = unquoted;
      }
    }
  });
  return env;
}

async function checkTransaction() {
  const env = loadEnv();
  const uri = env.MONGODB_URI || process.env.MONGODB_URI;
  
  if (!uri) {
    console.error("ERROR: MONGODB_URI is not set in .env.local");
    process.exit(1);
  }
  
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    const db = client.db('silverlobster');
    const transactions = db.collection('transactions');
    
    // Look for the specific transaction
    const transaction = await transactions.findOne({ 
      $or: [
        { _id: "69ca9b22dc3fad296ceec42b" },
        { paymentReference: "sl_1774885667181_mipg8y" }
      ]
    });
    
    if (!transaction) {
      console.log('❌ Transaction not found');
      return;
    }
    
    console.log('✅ Transaction found:');
    console.log('- ID:', transaction._id?.toString());
    console.log('- Payment Reference:', transaction.paymentReference);
    console.log('- Status:', transaction.status);
    console.log('- Firebase Posted:', transaction.firebase_posted);
    
    console.log('\n📦 Form Data (Customer & Delivery):');
    if (transaction.formData) {
      console.log('- Customer:', transaction.formData.customerName);  
      console.log('- Phone:', transaction.formData.phone);
      console.log('- Email:', transaction.formData.email);
      console.log('- Location/Address:', transaction.formData.location);
      console.log('- Order Type:', transaction.formData.orderType);
      console.log('- Delivery Notes:', transaction.formData.deliveryNotes);
    }
    
    console.log('\n🛒 Cart Items:');
    if (transaction.cartItems) {
      transaction.cartItems.forEach((item, index) => {
        console.log(`${index + 1}. ${item.title} x${item.quantity} - GHC ${item.discountedPrice}`);
        if (item.selectedExtras?.length > 0) {
          item.selectedExtras.forEach(extra => {
            console.log(`   + ${extra.name} - GHC ${extra.price}`);
          });
        }
      });
    }
    
    console.log('\n📋 SmartSale Payload:');
    if (transaction.smartSalePayload) {
      console.log('✅ Payload EXISTS');
      console.log('- Payload Type:', typeof transaction.smartSalePayload);
      
      if (transaction.smartSalePayload.request?.backOfficeRemarks) {
        const remarks = transaction.smartSalePayload.request.backOfficeRemarks;
        console.log('📍 Delivery Details in Payload:');
        console.log('- Address:', remarks.address);
        console.log('- Email:', remarks.email);  
        console.log('- Phone:', remarks.phone);
        console.log('- Pickup Option:', remarks.pickup_option);
        console.log('- ETA:', remarks.eta);
      }
    } else {
      console.log('❌ NO PAYLOAD STORED');
    }
    
    console.log('\n🔥 Firebase Error:');
    console.log(transaction.firebase_error || 'No error recorded');
    
  } catch (error) {
    console.error('Database connection error:', error);
  } finally {
    await client.close();
  }
}

checkTransaction();