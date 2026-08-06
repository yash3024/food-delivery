// 1. Initialize Swiper ONLY if it exists on the current page (e.g., index.html)
if (document.querySelector('.mySwiper')) {
    var swiper = new Swiper(".mySwiper", {
        loop: true,
        navigation: {
            nextEl: "#next",
            prevEl: "#prev",
        },
    });
}

// 2. Select DOM Elements
const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cardList = document.querySelector('.card-list');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');

// 3. Safe Event Listeners (prevents errors if elements are missing on some pages)
if (cartIcon && cartTab) {
    cartIcon.addEventListener('click', (e) => {
        e.preventDefault();
        cartTab.classList.add('cart-tab-active');
    });
}
if (closeBtn && cartTab) {
    closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cartTab.classList.remove('cart-tab-active');
    });
}
if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', (e) => {
        e.preventDefault();
        mobileMenu.classList.toggle('mobile-menu-active');
    });
}

// 4. State Management
let productList = [];
// Retrieve cart from localStorage, or start with an empty array if nothing is saved
let cartItems = JSON.parse(localStorage.getItem('foodieCart')) || [];

// Function to save the current cart state to local memory
const saveCartToMemory = () => {
    localStorage.setItem('foodieCart', JSON.stringify(cartItems));
}

// 5. Build the Product Cards
const showCards = () => {
    if (!cardList) return; // Stop if this page doesn't have a product grid
    cardList.innerHTML = ''; 
    
    productList.forEach(product => {
        const orderCard = document.createElement('div');
        orderCard.classList.add('order-card');
        orderCard.dataset.id = product.id; 
        
        orderCard.innerHTML = `
            <div class="card-image">
                <img src="${product.image}">
            </div>
            <h4>${product.name}</h4>
            <h4 class="price">${product.price}</h4>
            <div class="action-area">
                <a href="#" class="btn card-btn">Add to Cart</a>
                
                <div class="quantity-controls" style="display: none; gap: 1rem; justify-content: center; align-items: center;">
                    <a href="#" class="quantity-btn card-minus"><i class="fa-solid fa-minus"></i></a>
                    <h4 class="card-quantity">1</h4>
                    <a href="#" class="quantity-btn card-plus"><i class="fa-solid fa-plus"></i></a>
                </div>
            </div>
        `;

        cardList.append(orderCard);

        const addBtn = orderCard.querySelector('.card-btn');
        const plusBtn = orderCard.querySelector('.card-plus');
        const minusBtn = orderCard.querySelector('.card-minus');

        addBtn.addEventListener('click', (e) => { e.preventDefault(); changeQuantity(product.id, 1); });
        plusBtn.addEventListener('click', (e) => { e.preventDefault(); changeQuantity(product.id, 1); });
        minusBtn.addEventListener('click', (e) => { e.preventDefault(); changeQuantity(product.id, -1); });
    });
    
    updateCardUI(); 
};

// 6. Handle Adding/Removing Items
const changeQuantity = (productId, changeAmount) => {
    let existingItem = cartItems.find(item => item.product.id === productId);
    
    if (existingItem) {
        existingItem.quantity += changeAmount;
        if (existingItem.quantity <= 0) {
            cartItems = cartItems.filter(item => item.product.id !== productId);
        }
    } else if (changeAmount > 0) {
        let product = productList.find(p => p.id === productId);
        if(product) {
            cartItems.push({ product: product, quantity: 1 });
        }
    }
    
    saveCartToMemory(); // Save changes immediately
    renderCart();       // Update the sidebar
    updateCardUI();     // Update the buttons on the cards
};

// 7. Sync Card Buttons with Cart Data
const updateCardUI = () => {
    if (!cardList) return; 
    
    document.querySelectorAll('.order-card').forEach(card => {
        let productId = parseInt(card.dataset.id);
        let itemInCart = cartItems.find(item => item.product.id === productId);
        
        let addBtn = card.querySelector('.card-btn');
        let controls = card.querySelector('.quantity-controls');
        
        if (itemInCart) {
            addBtn.style.display = 'none';
            controls.style.display = 'flex';
            controls.querySelector('.card-quantity').textContent = itemInCart.quantity;
        } else {
            addBtn.style.display = 'inline-block';
            controls.style.display = 'none';
        }
    });
};

// 8. Render the Cart Sidebar and Update Badge
const renderCart = () => {
    let totalQuantity = 0;
    let totalPrice = 0;

    // Calculate totals first
    cartItems.forEach(item => {
        let price = parseFloat(item.product.price.replace(/[^0-9.]/g, '')); // The NaN fix
        totalPrice += price * item.quantity;
        totalQuantity += item.quantity;
    });

    // Update the notification badge on the shopping bag icon (exists on all pages)
    const cartBadge = document.querySelector('.cart-value');
    if (cartBadge) {
        cartBadge.textContent = totalQuantity;
        
        // Hide the yellow circle if cart is empty, show it if not
        if (totalQuantity === 0) {
            cartBadge.style.display = 'none';
        } else {
            cartBadge.style.display = 'block';
        }
    }

    // Only try to populate the sidebar if the sidebar HTML exists on the current page
    if (cartList && cartTotal) {
        cartList.innerHTML = '';

        cartItems.forEach(item => {
            let price = parseFloat(item.product.price.replace(/[^0-9.]/g, ''));

            const cartItem = document.createElement('div');
            cartItem.classList.add('item');
            cartItem.innerHTML = `
                <div class="item-image">
                    <img src="${item.product.image}">
                </div>
                <div class="detail">
                    <h4>${item.product.name}</h4>
                    <h4 class="item-total">Rs ${(price * item.quantity).toFixed(2)}</h4>
                </div>
                <div class="flex">
                    <a href="#" class="quantity-btn minus"><i class="fa-solid fa-minus"></i></a>
                    <h4 class="quantity-value">${item.quantity}</h4>
                    <a href="#" class="quantity-btn plus"><i class="fa-solid fa-plus"></i></a>
                </div>
            `;
            
            cartItem.querySelector('.plus').addEventListener('click', (e) => {
                e.preventDefault();
                changeQuantity(item.product.id, 1);
            });
            
            cartItem.querySelector('.minus').addEventListener('click', (e) => {
                e.preventDefault();
                changeQuantity(item.product.id, -1);
            });

            cartList.appendChild(cartItem);
        });

        cartTotal.textContent = `Rs ${totalPrice.toFixed(2)}`;
    }
};

// 9. Initialize the App
const initApp = () => {
    fetch('products.json')
        .then(response => response.json())
        .then(data => {
            productList = data;
            showCards();
            renderCart(); // Loads the cart numbers as soon as the page opens
        })
        .catch(error => console.error("Error loading products:", error));
}

initApp();



//EXTRA BUTTONS
// 1. Sign In & Get App Buttons
const allBtns = document.querySelectorAll('.btn');

allBtns.forEach(btn => {
    // Sign In Button Alert
    if (btn.textContent.includes('Sign in')) {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            alert("This Feature is under development");
        });
    }
    
    // Get the App Redirect
    if (btn.textContent.includes('Get the App')) {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Redirects to the Google Play Store (you can change this URL)
            window.location.href = "https://play.google.com/store/apps"; 
        });
    }
});

// 2. Subscribe Button Logic
const subscribeBtns = Array.from(allBtns).filter(btn => btn.textContent.includes('Subscribe'));

subscribeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Find the email input right before the subscribe button
        const emailInput = btn.previousElementSibling; 
        
        // Basic check to ensure it's not empty before showing success
        if (emailInput && emailInput.value.trim() !== "") {
            alert("You have successfully subscribed");
            emailInput.value = ''; // Reset the form field
        } else {
            alert("Please enter a valid email address first."); 
        }
    });
});

// 3. Form Submission Handling (Contact & Franchise Forms)
const allForms = document.querySelectorAll('form');

allForms.forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Stop the page from reloading
        
        // Find the submit button inside this specific form to know which form it is
        const submitBtn = form.querySelector('button[type="submit"]');
        
        if (submitBtn) {
            if (submitBtn.textContent.includes('Send Message')) {
                alert("Your feedback is successfully submitted");
                form.reset(); // Clears all input fields
            } 
            else if (submitBtn.textContent.includes('Submit Application')) {
                alert("Your application is successfully submitted");
                form.reset(); // Clears all input fields
            }
        }
    });
});