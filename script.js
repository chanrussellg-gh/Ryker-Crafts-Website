// Ryker Crafts website
// Basic functions for the shop, cart, account and order tracker.

var cartKey = "ryker_cart_v1";
var usersKey = "ryker_users_db_v1";
var userKey = "ryker_user_v1";
var ordersKey = "ryker_orders_v1";
var themeKey = "ryker_theme_v1";

var imageFolder = "images/";
var imageFiles = {
  logo: "image_d8b844.jpg",
  hero1: "hero-1.jpg",
  hero2: "hero-2.jpg",
  hero3: "hero-3.jpg",
  offer1: "offer-1.jpg",
  offer2: "offer-2.jpg",
  offer3: "offer-3.jpg",
  offer4: "offer-4.jpg",
  product1: "product-1.jpg",
  product2: "product-2.jpg",
  product3: "product-3.jpg",
  product4: "product-4.jpg",
  product5: "product-5.jpg",
  product6: "product-6.jpg",
  product7: "product-7.jpg",
  product8: "product-8.jpg"
};

var pageWasRefreshed = false;
try {
  var navigationEntries = performance.getEntriesByType("navigation");
  if (navigationEntries.length > 0 && navigationEntries[0].type === "reload") {
    pageWasRefreshed = true;
  } else if (performance.navigation && performance.navigation.type === 1) {
    pageWasRefreshed = true;
  }
} catch (error) {}

if (pageWasRefreshed) {
  sessionStorage.removeItem(cartKey);
  sessionStorage.removeItem(usersKey);
  sessionStorage.removeItem(userKey);
  sessionStorage.removeItem(ordersKey);
  sessionStorage.removeItem(themeKey);
}

var products = [
  {id:"prod-1",name:"Weapon 1",price:300,category:"Weapons",img:imageFiles.product1,desc:"Tempered spring-steel training blade built for tournament sparring and historical fencing drills."},
  {id:"prod-2",name:"Weapon 2",price:150,category:"Weapons",img:imageFiles.product2,desc:"High-impact synthetic training sword ideal for beginner drills, solo forms, and controlled partner work."},
  {id:"prod-3",name:"Protective Gear 1",price:220,category:"Protective Gear",img:imageFiles.product3,desc:"Heavy clamshell sparring gauntlets engineered to protect fingers and thumbs against full-force strikes."},
  {id:"prod-4",name:"Protective Gear 2",price:110,category:"Protective Gear",img:imageFiles.product4,desc:"350N rated HEMA fencing mask with reinforced mesh and padded bib for dependable head protection."},
  {id:"prod-5",name:"Utility 1",price:45,category:"Utilities",img:imageFiles.product5,desc:"Heavy-duty padded gear bag and blade carrier designed to organize and transport all your training equipment."},
  {id:"prod-6",name:"Utility 2",price:60,category:"Utilities",img:imageFiles.product6,desc:"Steel maintenance kit with rust-preventative oil, sanding blocks, and leather grip wrap."},
  {id:"prod-7",name:"Merchandise 1",price:25,category:"Merchandise",img:imageFiles.product7,desc:"Official Ryker Crafts breathable cotton club shirt featuring our signature Saber-R emblem."},
  {id:"prod-8",name:"Merchandise 2",price:35,category:"Merchandise",img:imageFiles.product8,desc:"Embroidered Ryker Crafts jacket patch and enamel pin collector set."},
  {id:"offer-1",name:"Special Offer 1",price:238,category:"Protective Gear",img:imageFiles.offer1,desc:"Heavy-duty sparring bundle crafted for maximum hand and wrist protection during high-intensity HEMA bouts."},
  {id:"offer-2",name:"Special Offer 2",price:249,category:"Protective Gear",img:imageFiles.offer2,desc:"Reinforced padded sparring jacket offering 350N puncture resistance and tailored mobility."},
  {id:"offer-3",name:"Special Offer 3",price:220,category:"Protective Gear",img:imageFiles.offer3,desc:"Articulated gauntlet plates designed to absorb heavy steel impacts without restricting grip."},
  {id:"offer-4",name:"Special Offer 4",price:302,category:"Weapons",img:imageFiles.offer4,desc:"Tournament-grade steel feder balanced for responsive blade control and safe flex."}
];

var activeProduct = null;
var modalQuantity = 1;
var currentSlide = 0;
var currentOfferSlide = 0;

function readData(key, defaultValue) {
  var saved = sessionStorage.getItem(key);
  if (saved === null) return defaultValue;
  try {
    return JSON.parse(saved);
  } catch (error) {
    return defaultValue;
  }
}

function saveData(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

function getCart() { return readData(cartKey, []); }
function getUsers() { return readData(usersKey, []); }
function getUser() { return readData(userKey, null); }
function getOrders() {
  var orders = readData(ordersKey, null);
  if (orders === null) {
    orders = [{id:"RC-1042",date:"Dec 04, 2026",customer:"Sample Customer",contact:"sample@rykercrafts.com",address:"Metro Manila, Philippines",payment:"GCash / Maya",items:"Weapon 1 (x1), Protective Gear 1 (x1)",total:520,step:3}];
    saveData(ordersKey, orders);
  }
  return orders;
}

function validateEmail(email) {
  if (!email) {
    return "Email address cannot be empty.";
  }
  if (/\s/.test(email)) {
    return "Email address cannot contain spaces.";
  }
  var atIndex = email.indexOf("@");
  if (atIndex === -1) {
    return "Email address must include an '@' symbol (e.g., name@example.com).";
  }
  if (atIndex === 0) {
    return "Email address must have a username before the '@' symbol.";
  }
  if (email.indexOf("@", atIndex + 1) !== -1) {
    return "Email address cannot contain more than one '@' symbol.";
  }
  var domain = email.slice(atIndex + 1);
  if (!domain) {
    return "Email address must include a domain name after '@'.";
  }
  if (domain.indexOf(".") === -1) {
    return "Email domain must contain a dot (e.g., gmail.com).";
  }
  if (domain.startsWith(".") || domain.endsWith(".")) {
    return "Email domain cannot start or end with a dot.";
  }
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return "Email address contains invalid characters or an invalid domain extension.";
  }
  return "";
}

function validatePhoneNumber(phone) {
  if (!phone) {
    return "Cell number cannot be empty.";
  }
  if (/[a-zA-Z]/.test(phone)) {
    return "Cell number cannot contain letters.";
  }
  if (!/^[+\d\s\-()]+$/.test(phone)) {
    return "Cell number can only contain digits, spaces, '+', '-', or parentheses.";
  }
  var digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < 10) {
    return "Cell number is too short (must have at least 10 digits, e.g., 09171234567).";
  }
  if (digitsOnly.length > 15) {
    return "Cell number is too long (must not exceed 15 digits).";
  }
  if (!/^(09\d{9}|\+?639\d{9}|\+?[1-9]\d{9,14})$/.test(phone.replace(/[\s\-()]/g, ""))) {
    return "Invalid phone number format. Use a valid 11-digit mobile number (09XXXXXXXXX) or international format (+639XXXXXXXXX).";
  }
  return "";
}

function validateGuestContact(contact) {
  if (!contact) {
    return "Contact information cannot be empty.";
  }
  if (contact.indexOf("@") !== -1) {
    return validateEmail(contact);
  }
  if (/[a-zA-Z]/.test(contact)) {
    return "If entering an email, include '@' and a valid domain; if entering a cell number, remove letters.";
  }
  return validatePhoneNumber(contact);
}

function setFormError(elementId, message) {
  var errorBox = document.getElementById(elementId);
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.style.display = message ? "block" : "none";
}

function loadPageImages() {
  var pageImages = document.querySelectorAll("img[data-image]");
  for (var i = 0; i < pageImages.length; i++) {
    var imageKey = pageImages[i].getAttribute("data-image");
    if (imageFiles[imageKey]) {
      pageImages[i].src = imageFolder + imageFiles[imageKey];
    }
  }
}

function showToast(message) {
  var toast = document.getElementById("rykerToast");
  if (!toast) return;
  toast.textContent = message;
  toast.style.display = "block";
  setTimeout(function () { toast.style.display = "none"; }, 3200);
}

function closeAllPanels() {
  var overlay = document.getElementById("uiOverlay");
  if (overlay) overlay.classList.remove("open");
  var panels = ["productModal", "profileModal", "cartDrawer", "menuDrawer"];
  for (var i = 0; i < panels.length; i++) {
    var panel = document.getElementById(panels[i]);
    if (panel) panel.classList.remove("open");
  }
}

function openPanel(panelId) {
  closeAllPanels();
  document.getElementById("uiOverlay").classList.add("open");
  document.getElementById(panelId).classList.add("open");
}

function createSharedUI() {
  var holder = document.createElement("div");
  holder.innerHTML =
    '<div class="ui-overlay" id="uiOverlay" onclick="closeAllPanels()"></div>' +
    '<div class="ui-modal" id="productModal"><div class="modal-header"><h3 id="pmTitle">Product Details</h3><button class="close-btn" onclick="closeAllPanels()">×</button></div>' +
    '<div class="product-modal-body"><div class="product-modal-img" id="pmImgBox"></div><div class="product-modal-meta"><span class="modal-category-badge" id="pmCategory"></span><span class="modal-price" id="pmPrice"></span></div>' +
    '<p class="modal-desc" id="pmDesc"></p><div class="modal-actions"><div class="qty-control"><button onclick="changeModalQty(-1)">-</button><span id="pmQty">1</span><button onclick="changeModalQty(1)">+</button></div><button class="primary-gold-btn" onclick="addModalProductToCart()">Add to Cart</button></div></div></div>' +
    '<div class="ui-modal" id="profileModal"><div class="modal-header"><h3 id="profileModalTitle">My Account</h3><button class="close-btn" onclick="closeAllPanels()">×</button></div><div id="profileModalBody"></div></div>' +
    '<div class="ui-drawer" id="cartDrawer"><div class="modal-header"><h3 id="cartDrawerTitle">Shopping Cart</h3><button class="close-btn" onclick="closeAllPanels()">×</button></div><div class="cart-items-list" id="cartItemsList"></div><div class="cart-footer" id="cartFooter"></div></div>' +
    '<div class="ui-drawer" id="menuDrawer"><div class="modal-header"><h3>Menu & Settings</h3><button class="close-btn" onclick="closeAllPanels()">×</button></div>' +
    '<div class="drawer-section mobile-nav-list"><h4>Navigation</h4><a href="index.html">HOME</a><a href="shop.html">SHOP</a><a href="about.html">ABOUT US</a></div>' +
    '<div class="drawer-section"><h4>Appearance Settings</h4><div class="theme-toggle-row"><button class="theme-btn" id="themeDarkBtn" onclick="setSiteTheme(&quot;dark&quot;)">Dark Mode</button><button class="theme-btn" id="themeLightBtn" onclick="setSiteTheme(&quot;light&quot;)">Light Mode</button></div></div>' +
    '<div class="drawer-section"><h4>Order Tracker</h4><div id="orderTrackerList"></div></div></div>' +
    '<div class="toast-msg" id="rykerToast"></div>';
  document.body.appendChild(holder);
}

function updateCartBadge() {
  var cart = getCart();
  var count = 0;
  for (var i = 0; i < cart.length; i++) count += cart[i].qty;
  var badges = document.querySelectorAll(".cart-badge");
  for (var j = 0; j < badges.length; j++) badges[j].textContent = count;
}

function openProductModal(productId) {
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === productId) activeProduct = products[i];
  }
  if (!activeProduct) return;
  modalQuantity = 1;
  document.getElementById("pmTitle").textContent = activeProduct.name;
  document.getElementById("pmCategory").textContent = activeProduct.category;
  document.getElementById("pmPrice").textContent = "$" + activeProduct.price.toFixed(2);
  document.getElementById("pmDesc").textContent = activeProduct.desc;
  document.getElementById("pmQty").textContent = modalQuantity;
  document.getElementById("pmImgBox").innerHTML =
    '<img src="' + imageFolder + activeProduct.img + '" alt="' + activeProduct.name + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'"><span class="img-placeholder" style="display:none">' + activeProduct.name + '</span>';
  openPanel("productModal");
}

function changeModalQty(change) {
  modalQuantity += change;
  if (modalQuantity < 1) modalQuantity = 1;
  document.getElementById("pmQty").textContent = modalQuantity;
}

function addToCart(productId, quantity) {
  var product = null;
  for (var i = 0; i < products.length; i++) {
    if (products[i].id === productId) product = products[i];
  }
  if (!product) return;
  var cart = getCart();
  var found = false;
  for (var j = 0; j < cart.length; j++) {
    if (cart[j].id === productId) {
      cart[j].qty += quantity;
      found = true;
    }
  }
  if (!found) cart.push({id:product.id,name:product.name,price:product.price,img:product.img,qty:quantity});
  saveData(cartKey, cart);
  updateCartBadge();
  showToast(product.name + " added to cart!");
}

function addModalProductToCart() {
  if (!activeProduct) return;
  addToCart(activeProduct.id, modalQuantity);
  closeAllPanels();
}

function openCartDrawer() {
  renderCartDrawer();
  openPanel("cartDrawer");
}

function updateCartItemQty(index, change) {
  var cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += change;
  if (cart[index].qty < 1) cart.splice(index, 1);
  saveData(cartKey, cart);
  updateCartBadge();
  renderCartDrawer();
}

function removeCartItem(index) {
  var cart = getCart();
  cart.splice(index, 1);
  saveData(cartKey, cart);
  updateCartBadge();
  renderCartDrawer();
}

function clearCart() {
  saveData(cartKey, []);
  updateCartBadge();
  renderCartDrawer();
  showToast("Cart cleared.");
}

function cartSubtotal(cart) {
  var subtotal = 0;
  for (var i = 0; i < cart.length; i++) subtotal += cart[i].price * cart[i].qty;
  return subtotal;
}

function renderCartDrawer() {
  var cart = getCart();
  var list = document.getElementById("cartItemsList");
  var footer = document.getElementById("cartFooter");
  document.getElementById("cartDrawerTitle").textContent = "Shopping Cart";
  if (cart.length === 0) {
    list.innerHTML = '<p class="empty-cart">Your shopping cart is empty.</p>';
    footer.innerHTML = "";
    return;
  }
  var html = "";
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    html += '<div class="cart-item"><div class="cart-item-info"><h4>' + item.name + '</h4><p>$' + item.price.toFixed(2) + ' each | Line: $' + (item.price * item.qty).toFixed(2) + '</p></div><div class="cart-item-controls"><button class="cart-mini-btn" onclick="updateCartItemQty(' + i + ',-1)">-</button><span>' + item.qty + '</span><button class="cart-mini-btn" onclick="updateCartItemQty(' + i + ',1)">+</button><button class="cart-mini-btn" onclick="removeCartItem(' + i + ')">×</button></div></div>';
  }
  list.innerHTML = html;
  var subtotal = cartSubtotal(cart);
  var shipping = 15;
  footer.innerHTML = '<div class="cart-summary-row"><span>Subtotal</span><span>$' + subtotal.toFixed(2) + '</span></div><div class="cart-summary-row"><span>Standard Shipping</span><span>$15.00</span></div><div class="cart-summary-row total"><span>Total</span><span>$' + (subtotal + shipping).toFixed(2) + '</span></div><button class="primary-gold-btn full-button" onclick="checkoutCart()">' + (getUser() ? "Checkout Now" : "Continue to Checkout") + '</button><button class="search-btn full-button" onclick="clearCart()">Clear Cart</button>';
}

function checkoutCart() {
  if (getCart().length === 0) return;
  var user = getUser();
  if (user) {
    placeOrder({name:user.name,contact:user.email + " / " + user.phone,address:user.address,payment:user.payment});
  } else {
    renderGuestCheckout();
  }
}

function renderGuestCheckout() {
  var cart = getCart();
  var list = document.getElementById("cartItemsList");
  var footer = document.getElementById("cartFooter");
  var total = cartSubtotal(cart) + 15;
  document.getElementById("cartDrawerTitle").textContent = "Guest Checkout";
  list.innerHTML = '<p class="form-note">Checking out as a guest. You can also log in or create an account from the profile button.</p>' +
    '<form novalidate onsubmit="submitGuestOrder(event)"><div id="gcError" class="form-error" style="display:none"></div><div class="form-group"><label>Full Name</label><input id="gcName" required></div><div class="form-group"><label>Contact (Email or Cell Number)</label><input id="gcContact" placeholder="e.g., name@email.com or 09171234567" required></div><div class="form-group"><label>Delivery Address</label><input id="gcAddress" required></div><div class="form-group"><label>Payment Method</label><select id="gcPayment"><option>GCash / Maya</option><option>Cash on Delivery (COD)</option><option>Credit / Debit Card</option><option>Bank Transfer</option></select></div><p class="cart-summary-row total">Total including shipping: $' + total.toFixed(2) + '</p><button class="primary-gold-btn full-button">Place Guest Order</button><button type="button" class="search-btn full-button" onclick="renderCartDrawer()">Back to Cart</button></form>';
  footer.innerHTML = "";
}

function submitGuestOrder(event) {
  event.preventDefault();
  var name = document.getElementById("gcName").value.trim();
  var contact = document.getElementById("gcContact").value.trim();
  var address = document.getElementById("gcAddress").value.trim();
  var payment = document.getElementById("gcPayment").value;

  if (!name) {
    setFormError("gcError", "Invalid Full Name: Please enter your full name.");
    return;
  }
  var contactError = validateGuestContact(contact);
  if (contactError) {
    setFormError("gcError", "Invalid Contact: " + contactError);
    return;
  }
  if (!address) {
    setFormError("gcError", "Invalid Delivery Address: Please enter your delivery address.");
    return;
  }

  setFormError("gcError", "");
  placeOrder({name:name,contact:contact,address:address,payment:payment});
}

function placeOrder(details) {
  var cart = getCart();
  if (cart.length === 0) return;
  var itemNames = [];
  for (var i = 0; i < cart.length; i++) itemNames.push(cart[i].name + " (x" + cart[i].qty + ")");
  var orders = getOrders();
  var id = "RC-" + Math.floor(1000 + Math.random() * 9000);
  orders.unshift({id:id,date:new Date().toLocaleDateString(),customer:details.name,contact:details.contact,address:details.address,payment:details.payment,items:itemNames.join(", "),total:cartSubtotal(cart)+15,step:1});
  saveData(ordersKey, orders);
  saveData(cartKey, []);
  updateCartBadge();
  closeAllPanels();
  showToast("Order " + id + " placed. Track it in the menu.");
}

function openProfileModal() {
  renderProfileModal("login");
  openPanel("profileModal");
}

function renderProfileModal(mode) {
  var title = document.getElementById("profileModalTitle");
  var body = document.getElementById("profileModalBody");
  var user = getUser();
  if (user) {
    title.textContent = "Account Profile";
    body.innerHTML = '<div class="profile-card"><p><b>Full Name:</b> ' + user.name + '</p><p><b>Email:</b> ' + user.email + '</p><p><b>Cell Number:</b> ' + user.phone + '</p><p><b>Address:</b> ' + user.address + '</p><p><b>Payment Method:</b> ' + user.payment + '</p></div><h4 class="form-heading">Edit Personal Details</h4><form novalidate onsubmit="handleUpdateProfile(event)"><div id="editError" class="form-error" style="display:none"></div><div class="form-group"><label>Full Name</label><input id="editName" value="' + user.name + '" required></div><div class="form-group"><label>Email Address</label><input type="email" id="editEmail" value="' + user.email + '" required></div><div class="form-group"><label>Cell Number</label><input type="tel" id="editPhone" value="' + user.phone + '" required></div><div class="form-group"><label>Shipping Address</label><input id="editAddress" value="' + user.address + '" required></div><div class="form-group"><label>Payment Method</label><select id="editPayment"><option>GCash / Maya</option><option>Credit / Debit Card</option><option>Cash on Delivery (COD)</option><option>Bank Transfer</option></select></div><button class="primary-gold-btn full-button">Save Changes</button></form><button class="search-btn full-button" onclick="handleLogout()">Log Out</button>';
    document.getElementById("editPayment").value = user.payment;
    return;
  }
  title.textContent = mode === "signup" ? "Create Account" : "Account Login";
  var tabs = '<div class="auth-tabs"><button class="auth-tab ' + (mode === "login" ? "active" : "") + '" onclick="renderProfileModal(\'login\')">Log In</button><button class="auth-tab ' + (mode === "signup" ? "active" : "") + '" onclick="renderProfileModal(\'signup\')">Sign Up</button></div>';
  if (mode === "signup") {
    body.innerHTML = tabs + '<form novalidate onsubmit="handleSignup(event)"><div id="suError" class="form-error" style="display:none"></div><div class="form-group"><label>Full Name</label><input id="suName" required></div><div class="form-group"><label>Email Address</label><input type="email" id="suEmail" placeholder="name@example.com" required></div><div class="form-group"><label>Cell Number</label><input type="tel" id="suPhone" placeholder="09171234567" required></div><div class="form-group"><label>Shipping Address</label><input id="suAddress" required></div><div class="form-group"><label>Preferred Payment Method</label><select id="suPayment"><option>GCash / Maya</option><option>Credit / Debit Card</option><option>Cash on Delivery (COD)</option><option>Bank Transfer</option></select></div><div class="form-group"><label>Password</label><input type="password" id="suPassword" required></div><button class="primary-gold-btn full-button">Sign Up</button></form>';
  } else {
    body.innerHTML = tabs + '<form novalidate onsubmit="handleLogin(event)"><div id="liError" class="form-error" style="display:none"></div><div class="form-group"><label>Email Address</label><input type="email" id="liEmail" placeholder="name@example.com" required></div><div class="form-group"><label>Password</label><input type="password" id="liPassword" required></div><button class="primary-gold-btn full-button">Log In</button></form>';
  }
}

function handleSignup(event) {
  event.preventDefault();
  var name = document.getElementById("suName").value.trim();
  var email = document.getElementById("suEmail").value.trim();
  var phone = document.getElementById("suPhone").value.trim();
  var address = document.getElementById("suAddress").value.trim();
  var payment = document.getElementById("suPayment").value;
  var password = document.getElementById("suPassword").value;

  if (!name) {
    setFormError("suError", "Invalid Full Name: Full name is required.");
    return;
  }
  var emailError = validateEmail(email);
  if (emailError) {
    setFormError("suError", "Invalid Email: " + emailError);
    return;
  }
  var phoneError = validatePhoneNumber(phone);
  if (phoneError) {
    setFormError("suError", "Invalid Cell Number: " + phoneError);
    return;
  }
  if (!address) {
    setFormError("suError", "Invalid Shipping Address: Shipping address is required.");
    return;
  }
  if (password.length < 6) {
    setFormError("suError", "Invalid Password: Password must be at least 6 characters long.");
    return;
  }

  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase()) {
      setFormError("suError", "Invalid Email: That email address is already registered.");
      return;
    }
  }

  setFormError("suError", "");
  var user = {name:name,email:email,phone:phone,address:address,payment:payment,password:password};
  users.push(user);
  saveData(usersKey, users);
  saveData(userKey, user);
  renderProfileModal("profile");
  showToast("Welcome, " + user.name + "!");
}

function handleLogin(event) {
  event.preventDefault();
  var email = document.getElementById("liEmail").value.trim();
  var password = document.getElementById("liPassword").value;

  var emailError = validateEmail(email);
  if (emailError) {
    setFormError("liError", "Invalid Email: " + emailError);
    return;
  }
  if (!password) {
    setFormError("liError", "Invalid Password: Please enter your password.");
    return;
  }

  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase() && users[i].password === password) {
      setFormError("liError", "");
      saveData(userKey, users[i]);
      renderProfileModal("profile");
      showToast("Logged in as " + users[i].name);
      return;
    }
  }
  setFormError("liError", "Login Failed: Email or password does not match any registered account.");
}

function handleUpdateProfile(event) {
  event.preventDefault();
  var user = getUser();
  if (!user) return;

  var name = document.getElementById("editName").value.trim();
  var email = document.getElementById("editEmail").value.trim();
  var phone = document.getElementById("editPhone").value.trim();
  var address = document.getElementById("editAddress").value.trim();
  var payment = document.getElementById("editPayment").value;

  if (!name) {
    setFormError("editError", "Invalid Full Name: Full name cannot be empty.");
    return;
  }
  var emailError = validateEmail(email);
  if (emailError) {
    setFormError("editError", "Invalid Email: " + emailError);
    return;
  }
  var phoneError = validatePhoneNumber(phone);
  if (phoneError) {
    setFormError("editError", "Invalid Cell Number: " + phoneError);
    return;
  }
  if (!address) {
    setFormError("editError", "Invalid Shipping Address: Shipping address cannot be empty.");
    return;
  }

  var oldEmail = user.email;
  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase() && users[i].email.toLowerCase() !== oldEmail.toLowerCase()) {
      setFormError("editError", "Invalid Email: Another account is already using that email address.");
      return;
    }
  }

  setFormError("editError", "");
  user.name = name;
  user.email = email;
  user.phone = phone;
  user.address = address;
  user.payment = payment;

  for (var j = 0; j < users.length; j++) {
    if (users[j].email.toLowerCase() === oldEmail.toLowerCase()) users[j] = user;
  }
  saveData(usersKey, users);
  saveData(userKey, user);
  renderProfileModal("profile");
  showToast("Personal details updated.");
}

function handleLogout() {
  sessionStorage.removeItem(userKey);
  renderProfileModal("login");
  showToast("Logged out.");
}

function openMenuDrawer() {
  renderOrderTracker();
  applySavedTheme();
  openPanel("menuDrawer");
}

function renderOrderTracker() {
  var orders = getOrders();
  var container = document.getElementById("orderTrackerList");
  var html = "";
  if (orders.length === 0) {
    container.innerHTML = '<p class="empty-cart">No orders yet.</p>';
    return;
  }
  for (var i = 0; i < orders.length; i++) {
    var order = orders[i];
    var labels = ["Placed", "Packing", "Shipped", "Delivered"];
    html += '<div class="order-card"><div class="order-card-header"><b>Order #' + order.id + '</b><b>$' + Number(order.total).toFixed(2) + '</b></div><p class="muted">' + order.date + '</p><p>' + order.items + '</p><p class="muted">Customer: ' + order.customer + '<br>Payment: ' + order.payment + '<br>Ship to: ' + order.address + '<br>Contact: ' + order.contact + '</p><div class="tracker-steps">';
    for (var j = 0; j < labels.length; j++) html += '<span class="tracker-step ' + (order.step >= j + 1 ? "done" : "") + '">' + labels[j] + '</span>';
    html += '</div>';
    if (order.step < 4) html += '<button class="quick-add-btn full-button" onclick="advanceOrderStep(' + i + ')">Simulate Next Delivery Stage</button>';
    else html += '<p class="delivered">Package Delivered</p>';
    html += '</div>';
  }
  container.innerHTML = html;
}

function advanceOrderStep(index) {
  var orders = getOrders();
  if (!orders[index] || orders[index].step >= 4) return;
  orders[index].step++;
  saveData(ordersKey, orders);
  renderOrderTracker();
  showToast("Order status updated.");
}

function applySavedTheme() {
  var theme = sessionStorage.getItem(themeKey) || "dark";
  document.body.classList.toggle("light-mode", theme === "light");
  var dark = document.getElementById("themeDarkBtn");
  var light = document.getElementById("themeLightBtn");
  if (dark && light) {
    dark.classList.toggle("active", theme === "dark");
    light.classList.toggle("active", theme === "light");
  }
}

function setSiteTheme(theme) {
  sessionStorage.setItem(themeKey, theme);
  applySavedTheme();
  showToast("Switched to " + theme + " mode.");
}

function filterShop() {
  var category = document.getElementById("categoryFilter");
  var search = document.getElementById("searchInput");
  var productList = document.getElementById("productList");
  if (!category || !search || !productList) return;

  var pattern;
  try {
    pattern = new RegExp(search.value, "i");
  } catch (error) {
    var safeText = search.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    pattern = new RegExp(safeText, "i");
  }

  var productsOnPage = productList.getElementsByClassName("product");
  var count = 0;
  for (var i = 0; i < productsOnPage.length; i++) {
    var item = productsOnPage[i];
    var name = item.querySelector(".name").textContent;
    var itemCategory = item.getAttribute("data-category");
    var matchesCategory = category.value === "all" || category.value === itemCategory;
    var matchesSearch = pattern.test(name);
    if (matchesCategory && matchesSearch) {
      item.style.display = "";
      count++;
    } else {
      item.style.display = "none";
    }
  }
  document.getElementById("offersSection").style.display =
    category.value === "all" && search.value === "" ? "" : "none";
  document.getElementById("productsHeading").textContent =
    category.value === "all" && search.value === "" ? "ALL PRODUCTS" : "SEARCH RESULTS";
  document.getElementById("noResultsMsg").style.display = count === 0 ? "block" : "none";
}

function resetShopFilter() {
  document.getElementById("categoryFilter").value = "all";
  document.getElementById("searchInput").value = "";
  filterShop();
}

function updateOfferDots() {
  var track = document.getElementById("offerTrack");
  var dotsContainer = document.getElementById("offerDots");
  if (!track || !dotsContainer) return;
  var cards = track.getElementsByClassName("offer-card");
  var perPage = window.innerWidth <= 650 ? 1 : 2;
  var totalPages = Math.max(1, Math.ceil(cards.length / perPage));
  if (currentOfferSlide >= totalPages) currentOfferSlide = totalPages - 1;
  var html = "";
  for (var i = 0; i < totalPages; i++) {
    html += '<button class="dot ' + (i === currentOfferSlide ? "on" : "") + '" type="button" onclick="showOfferSlide(' + i + ')"></button>';
  }
  dotsContainer.innerHTML = html;
  track.style.transform = "translateX(-" + (currentOfferSlide * 100) + "%)";
}

function showOfferSlide(index) {
  var track = document.getElementById("offerTrack");
  if (!track) return;
  var cards = track.getElementsByClassName("offer-card");
  var perPage = window.innerWidth <= 650 ? 1 : 2;
  var totalPages = Math.max(1, Math.ceil(cards.length / perPage));
  if (index < 0) index = totalPages - 1;
  if (index >= totalPages) index = 0;
  currentOfferSlide = index;
  track.style.transform = "translateX(-" + (index * 100) + "%)";
  var dots = document.querySelectorAll("#offerDots .dot");
  for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("on", i === index);
}

function moveOffers(direction) {
  showOfferSlide(currentOfferSlide + direction);
}

function showSlide(index) {
  var track = document.getElementById("heroTrack");
  if (!track) return;
  var dots = document.querySelectorAll("#heroDots .dot");
  currentSlide = index;
  track.style.transform = "translateX(-" + (index * 100) + "%)";
  for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("on", i === index);
}

function changeSlide(direction) {
  var dots = document.querySelectorAll("#heroDots .dot");
  var next = currentSlide + direction;
  if (next < 0) next = dots.length - 1;
  if (next >= dots.length) next = 0;
  showSlide(next);
}

window.addEventListener("resize", updateOfferDots);

window.addEventListener("DOMContentLoaded", function () {
  createSharedUI();
  loadPageImages();
  updateCartBadge();
  applySavedTheme();
  updateOfferDots();
  var searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.addEventListener("keyup", filterShop);
  filterShop();
});
