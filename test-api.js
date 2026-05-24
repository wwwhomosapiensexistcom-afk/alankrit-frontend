const API = 'http://localhost:3001/api';

async function runTests() {
  console.log('--- TEST 1: New Customer Signup ---');
  try {
    const res1 = await fetch(API + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        phone: '9999999999',
        email: 'test@test.com',
        password: 'Test@1234',
        role: 'customer'
      })
    });
    const data1 = await res1.json();
    console.log('Register response:', data1.success ? 'SUCCESS' : 'FAILED', data1);
  } catch(e) { console.log('Register Error:', e.message); }

  console.log('\n--- TEST 2: Customer Login ---');
  let customerToken = '';
  let customerId = '';
  try {
    const res2 = await fetch(API + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9999999999', password: 'Test@1234' })
    });
    const data2 = await res2.json();
    console.log('Login response:', data2.success ? 'SUCCESS' : 'FAILED', data2);
    if (data2.success) {
      customerToken = data2.token;
      customerId = data2.data.user.id;
    }
  } catch(e) { console.log('Login Error:', e.message); }

  console.log('\n--- TEST 3: Full Checkout (API Level) ---');
  try {
    const rpRes = await fetch(API + '/payment/create-order', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({ amount: 15000 })
    });
    const rpData = await rpRes.json();
    console.log('Razorpay Order Creation:', rpData.success ? 'SUCCESS' : 'FAILED', rpData);

    const orderRes = await fetch(API + '/orders', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        customerId: customerId,
        items: [{ productId: 'cmolxt5wc0002f2llfcjsyw5d', quantity: 1 }],
        shippingAddress: '123 Test St, Test City, TS - 123456',
        paymentStatus: 'Paid',
        status: 'Confirmed',
        subtotal: 14500,
        shippingCost: 0,
        gstAmount: 500,
        totalAmount: 15000
      })
    });
    const orderData = await orderRes.json();
    console.log('Order Saving:', orderData.success ? 'SUCCESS' : 'FAILED', orderData.data ? `Order ID: ${orderData.data.id}` : orderData);
  } catch(e) { console.log('Checkout Error:', e.message); }

  console.log('\n--- TEST 4: Admin Login ---');
  try {
    const res4 = await fetch(API + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@alankrit.com', password: 'admin123' })
    });
    const data4 = await res4.json();
    console.log('Admin Login response:', data4.success ? 'SUCCESS' : 'FAILED');
    if (data4.success) console.log(`Logged in as: ${data4.data.user.role}`);
  } catch(e) { console.log('Admin Login Error:', e.message); }
}

runTests();
