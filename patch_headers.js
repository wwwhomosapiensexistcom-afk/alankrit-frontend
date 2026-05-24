import fs from 'fs';

const files = ['index.html', 'shop.html', 'cart.html', 'product.html', 'transparency.html', 'account.html'];

const snippet = `      <div class="nav-links" style="position: relative;">
        <a href="/account.html" id="accountLink">Account</a>
        <div id="accountDropdown" style="display:none; position:absolute; top:100%; right:50px; background:white; border:1px solid var(--color-border); padding:15px; width:150px; text-align:left; z-index:100; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <p id="accountGreeting" style="font-weight:bold; margin-bottom:10px; font-size:14px;"></p>
          <a href="/account.html" style="display:block; margin-bottom:5px; font-size:13px;" onclick="sessionStorage.setItem('rak_tab','orders')">My Orders</a>
          <a href="/account.html" style="display:block; margin-bottom:5px; font-size:13px;" onclick="sessionStorage.setItem('rak_tab','wishlist')">My Wishlist</a>
          <a href="/account.html" style="display:block; margin-bottom:10px; font-size:13px;" onclick="sessionStorage.setItem('rak_tab','details')">My Details</a>
          <hr style="margin-bottom:10px;">
          <a href="#" onclick="sessionStorage.removeItem('rak_customer'); window.location.reload(); return false;" style="display:block; color:red; font-size:13px;">Logout</a>
        </div>
        <a href="/cart.html" style="margin-left:15px;" id="cartLink">Cart (<span id="cartCount">0</span>)</a>
      </div>`;

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/<div class="nav-links">\s*<a href="\/cart\.html"(.*?)>Cart \(<span id="cartCount">0<\/span>\)<\/a>\s*<\/div>/g, snippet);
  content = content.replace(/<div class="nav-links">\s*<a href="\/account\.html" id="accountLink">Account<\/a>\s*<a href="\/cart\.html">Cart \(<span id="cartCount">0<\/span>\)<\/a>\s*<\/div>/g, snippet);

  if (f === 'cart.html') {
    content = content.replace(/id="cartLink"/g, 'id="cartLink" style="color:var(--color-charcoal); border-bottom:1px solid var(--color-charcoal)"');
  }

  fs.writeFileSync(f, content);
});

console.log("Headers patched.");
