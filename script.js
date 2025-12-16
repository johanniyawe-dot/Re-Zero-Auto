document.addEventListener('DOMContentLoaded', () => {
    // ---- VARIABLES & INITIAL SETUP ----
    const cartCountSpan = document.getElementById('cart-count');
    const productsContainer = document.querySelector('.product-gallery');
    const uploadForm = document.getElementById('upload-form');
    const cartItemsContainer = document.getElementById('cart-items');
    const totalElement = document.getElementById('total-price');
    const orderForm = document.getElementById('order-form');

    // Rename 'products' to 'cars' for clarity in context
    let cars = JSON.parse(localStorage.getItem('cars')) || [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // ---- FUNCTIONS ----
    
    // Updates the cart count in the header on every page
    function updateCartCount() {
        if (cartCountSpan) {
            // Cars are sold one at a time, so cart count is the number of unique cars
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0); 
            cartCountSpan.textContent = totalItems;
        }
    }

    // Renders the car gallery on the showroom page (cars_index.html)
    function renderCars() {
        if (!productsContainer) return;
        productsContainer.innerHTML = '<h2>Our Showroom</h2>';
        cars.forEach(car => {
            const productCard = document.createElement('div');
            productCard.classList.add('product-card');
            productCard.innerHTML = `
                <img src="${car.image}" alt="${car.name}">
                <h3>${car.name}</h3>
                <p>₦${car.price.toLocaleString('en-NG')}</p>
                <button class="add-to-cart" data-id="${car.id}">Enquire / Add to Cart</button>
            `;
            productsContainer.appendChild(productCard);
        });
    }

    // Renders the cart items on the checkout page (cars_checkout.html)
    function renderCart() {
        if (!cartItemsContainer || !totalElement) return;
        cartItemsContainer.innerHTML = '';
        let total = 0;
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Your cart is empty. Please add a car from the showroom.</p>';
        }
        cart.forEach(item => {
            // Use 'cars' list to find the item details
            const car = cars.find(p => p.id === item.id);
            if (car) {
                const cartItem = document.createElement('div');
                cartItem.classList.add('cart-item');
                // Note: Car quantity is usually 1, but maintaining structure for future use
                cartItem.innerHTML = `
                    <span>${car.name} x${item.quantity}</span>
                    <span>₦${(car.price * item.quantity).toLocaleString('en-NG')}</span>
                `;
                cartItemsContainer.appendChild(cartItem);
                total += car.price * item.quantity;
            }
        });
        totalElement.textContent = `Total Purchase Price: ₦${total.toLocaleString('en-NG')}`;
    }

    // ---- EVENT LISTENERS ----

    // Handles car listing form submission on cars_upload.html
    if (uploadForm) {
        uploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('product-name').value;
            const price = document.getElementById('product-price').value;
            const imageFile = document.getElementById('product-image').files[0];

            if (imageFile) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const newCar = { // Use newCar object
                        id: Date.now(),
                        name: name,
                        price: parseFloat(price),
                        image: event.target.result
                    };
                    cars.push(newCar); // Push to cars array
                    localStorage.setItem('cars', JSON.stringify(cars)); // Save to 'cars' key
                    alert('Car listed successfully! Check the Showroom page.');
                    uploadForm.reset();
                };
                reader.readAsDataURL(imageFile);
            }
        });
    }

    // Handles "Add to Cart" button clicks on cars_index.html
    if (productsContainer) {
        productsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart')) {
                const carId = parseInt(e.target.dataset.id);
                const existingItem = cart.find(item => item.id === carId);

                if (existingItem) {
                    // For cars, maybe we only allow one, or increment if user insists
                    existingItem.quantity++; 
                } else {
                    cart.push({ id: carId, quantity: 1 });
                }

                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                alert('Car added to cart for purchase request!');
            }
        });
    }

    // Handles order placement on cars_checkout.html
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (cart.length === 0) {
                alert('Your cart is empty! Please select a car first.');
                return;
            }

            const fullName = document.getElementById('full-name').value;
            const contactDetail = document.getElementById('delivery-address').value;
            const total = totalElement.textContent;

            alert(`Purchase Request Submitted for ${fullName}!\n\nContact Detail: ${contactDetail}\n\n${total}\n\nThank you! A representative will contact you shortly to finalize payment and collection details.`);

            // Clear the cart
            localStorage.removeItem('cart');
            cart = [];
            updateCartCount();
            renderCart();
            orderForm.reset();
        });
    }

    // ---- INITIAL RENDER CALLS ----
    renderCars(); // Changed to renderCars
    renderCart();
    updateCartCount();

    // ---- CAROUSEL SLIDER LOGIC ----
    const slidesContainer = document.querySelector('.slides-container');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (slidesContainer) {
        let currentSlide = 0;
        const totalSlides = slidesContainer.children.length;

        function goToSlide(index) {
            slidesContainer.style.transform = `translateX(${-index * 100}%)`;
        }

        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % totalSlides;
            goToSlide(currentSlide);
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
            goToSlide(currentSlide);
        });

        // Optional: Add auto-play functionality
        setInterval(() => {
            currentSlide = (currentSlide + 1) % totalSlides;
            goToSlide(currentSlide);
        }, 5000); // Change slide every 5 seconds
    }
});