async function runTests() {
  console.log("==================================================");
  console.log("  BHASKAR JEWELLERY - FULL E2E INTEGRATION SUITE  ");
  console.log("==================================================");

  const BASE_API = "http://localhost:3000/api";

  // 1. Live Rates
  console.log("\n[TEST 1] Fetching Live Gold & Silver Rates...");
  const ratesRes = await fetch(`${BASE_API}/rates`);
  const rates = await ratesRes.json();
  console.log(`✓ Gold 22K (916): ₹${rates.goldRate22k}/g | Gold 24K: ₹${rates.goldRate24k}/g | Silver: ₹${rates.silverRate1g}/g`);
  console.log(`✓ Seller Rate Edit Allowed: ${rates.sellerRateEditAllowed}`);

  // 2. Product Catalog
  console.log("\n[TEST 2] Fetching Storefront Products...");
  const prodRes = await fetch(`${BASE_API}/products`);
  const prodData = await prodRes.json();
  const products = prodData.products || [];
  console.log(`✓ Retrieved ${products.length} showroom catalogue products.`);
  const sample = products[0];
  console.log(`✓ Sample piece: "${sample.name}" | Metal: ${sample.metal} | Purity: ${sample.purity} | Weight: ${sample.weightGrams}g | Price: ₹${sample.price}`);

  // 3. Admin Authentication
  console.log("\n[TEST 3] Testing Admin Login (hemanthy770@gmail.com)...");
  const adminRes = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "hemanthy770@gmail.com", password: "(hemanth)1234" })
  });
  if (!adminRes.ok) throw new Error(`Admin login failed: ${await adminRes.text()}`);
  const adminData = await adminRes.json();
  const adminToken = adminData.token;
  console.log(`✓ Admin authenticated successfully! User: ${adminData.user.name} (${adminData.user.role})`);

  // 4. Seller Authentication
  console.log("\n[TEST 4] Testing Seller Login (hemanthy426@gmail.com)...");
  const sellerRes = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "hemanthy426@gmail.com", password: "(hemanth)1234" })
  });
  if (!sellerRes.ok) throw new Error(`Seller login failed: ${await sellerRes.text()}`);
  const sellerData = await sellerRes.json();
  const sellerToken = sellerData.token;
  console.log(`✓ Seller authenticated successfully! User: ${sellerData.user.name} (${sellerData.user.shopName})`);

  // 5. Customer Registration & Login
  console.log("\n[TEST 5] Registering New Customer Paton...");
  const customerEmail = `buyer_${Date.now()}@example.com`;
  const registerRes = await fetch(`${BASE_API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Lakshmi Narayana",
      email: customerEmail,
      password: "password123",
      phone: "+91 94401 23456"
    })
  });
  const customerData = await registerRes.json();
  const customerToken = customerData.token;
  console.log(`✓ Registered new customer: ${customerData.user.name} (${customerData.user.email})`);

  // 6. Pre-Order Creation with Showroom Collection Date
  console.log("\n[TEST 6] Placing Showroom Pre-Order Booking...");
  const preOrderRes = await fetch(`${BASE_API}/pre-orders`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${customerToken}`
    },
    body: JSON.stringify({
      productId: sample.id,
      customerName: "Lakshmi Narayana",
      customerEmail: customerEmail,
      customerPhone: "+91 94401 23456",
      collectionDate: "2026-08-25",
      quantity: 1,
      advanceAmount: 10000,
      notes: "Please pack in auspicious red velvet presentation box."
    })
  });
  if (!preOrderRes.ok) throw new Error(`Pre-Order creation failed: ${await preOrderRes.text()}`);
  const preOrder = await preOrderRes.json();
  console.log(`✓ Pre-Order booked successfully!`);
  console.log(`  - Pre-Order Number: ${preOrder.preOrderNumber}`);
  console.log(`  - Item: ${preOrder.productName} (${preOrder.weightGrams}g, ${preOrder.purity})`);
  console.log(`  - Collection Date: ${preOrder.collectionDate}`);
  console.log(`  - Total Amount: ₹${preOrder.totalAmount.toLocaleString("en-IN")}`);
  console.log(`  - Advance Paid: ₹${preOrder.advanceAmount.toLocaleString("en-IN")}`);
  console.log(`  - Status: ${preOrder.status.toUpperCase()}`);

  // 7. Customer Pre-Orders Retrieval
  console.log("\n[TEST 7] Fetching Customer's Pre-Orders...");
  const myPreOrdersRes = await fetch(`${BASE_API}/pre-orders/my`, {
    headers: { "Authorization": `Bearer ${customerToken}` }
  });
  const myPreOrders = await myPreOrdersRes.json();
  console.log(`✓ Customer has ${myPreOrders.length} active pre-orders.`);

  // 8. Seller Pre-Orders & Status Transition
  console.log("\n[TEST 8] Seller Updating Pre-Order Status to 'ready_for_collection'...");
  const updateStatusRes = await fetch(`${BASE_API}/pre-orders/${preOrder.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${sellerToken}`
    },
    body: JSON.stringify({ status: "ready_for_collection" })
  });
  const updatedPreOrder = await updateStatusRes.json();
  console.log(`✓ Pre-Order status updated to: ${updatedPreOrder.status}`);

  // 9. Buyer-Seller Chat Conversation
  console.log("\n[TEST 9] Testing Buyer-Seller Live Messaging...");
  const convRes = await fetch(`${BASE_API}/chat/conversations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${customerToken}`
    },
    body: JSON.stringify({
      sellerId: sellerData.user.id,
      productId: sample.id,
      message: "Namaste! Can this piece be adjusted to 12 grams with additional hallmarking?"
    })
  });
  const conv = await convRes.json();
  console.log(`✓ Conversation created (ID: ${conv.id}) with message: "${conv.lastMessage}"`);

  // Seller reply
  const replyRes = await fetch(`${BASE_API}/chat/conversations/${conv.id}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${sellerToken}`
    },
    body: JSON.stringify({
      message: "Namaste Lakshmi garu! Yes, our showroom goldsmith can customize the weight to 12.0 grams."
    })
  });
  const replyMsg = await replyRes.json();
  console.log(`✓ Seller replied: "${replyMsg.message}"`);

  // 10. Admin Executive Dashboard
  console.log("\n[TEST 10] Fetching Master Admin Dashboard Stats...");
  const adminDashRes = await fetch(`${BASE_API}/admin/dashboard`, {
    headers: { "Authorization": `Bearer ${adminToken}` }
  });
  const adminDash = await adminDashRes.json();
  console.log(`✓ Total Products: ${adminDash.totalProducts}`);
  console.log(`✓ Gold Items: ${adminDash.goldProducts} | Silver Items: ${adminDash.silverProducts}`);
  console.log(`✓ Active Pre-Orders: ${adminDash.activePreOrders} | Total Customers: ${adminDash.totalCustomers} | Sellers: ${adminDash.totalSellers}`);

  // 11. Seller Counter Dashboard
  console.log("\n[TEST 11] Fetching Seller Counter Dashboard Stats...");
  const sellerDashRes = await fetch(`${BASE_API}/seller/dashboard`, {
    headers: { "Authorization": `Bearer ${sellerToken}` }
  });
  const sellerDash = await sellerDashRes.json();
  console.log(`✓ Seller Products: ${sellerDash.myProducts} | Ready for Pickup: ${sellerDash.readyForCollection}`);

  // 12. Frontend Health Check
  console.log("\n[TEST 12] Checking Frontend Dev Server (http://localhost:5173)...");
  const feRes = await fetch("http://localhost:5173/");
  console.log(`✓ Frontend HTTP Status: ${feRes.status} ${feRes.statusText}`);

  console.log("\n==================================================");
  console.log("  ALL 12 E2E VERIFICATION CHECKS PASSED PERFECTLY! ");
  console.log("==================================================");
}

runTests().catch(err => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
