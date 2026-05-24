const fs = require('fs');
const files = [
  'admin/dashboard.html', 'admin/orders.html', 'admin/content.html', 
  'admin/gold-rates.html', 'admin/categories.html', 'admin/discounts.html', 
  'admin/products.html'
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    if (!content.includes('href="./settings.html"')) {
      content = content.replace(
        /<a href="\.\/products\.html">Products<\/a>/g,
        '<a href="./products.html">Products</a>\n        <a href="./settings.html">Settings</a>'
      );
      fs.writeFileSync(f, content);
    }
  }
});
console.log("Admin navs patched.");
