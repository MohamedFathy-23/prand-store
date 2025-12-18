let cart = [];
let total = 0;

// 1. استهداف عناصر الصفحة
const sideCart = document.getElementById('sideCart');
const overlay = document.getElementById('overlay');
const openCartBtn = document.getElementById('openCart');
const closeCartBtn = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const totalPriceElement = document.getElementById('totalPrice');
const badgeCount = document.getElementById('badge-count');
const cartCountDisplay = document.getElementById('cart-count-display');
const checkoutBtn = document.querySelector('.btn-checkout');

// --- وظائف فتح وإغلاق السلة ---
openCartBtn.onclick = () => {
    sideCart.classList.add('active');
    overlay.classList.add('active');
};

const closeCartFunc = () => {
    sideCart.classList.remove('active');
    overlay.classList.remove('active');
};

closeCartBtn.onclick = closeCartFunc;
overlay.onclick = closeCartFunc;

// --- وظيفة الإضافة للسلة ---
function addToCart(name, price) {
    cart.push({ name, price });
    updateUI();
    
    // تأثير حركي عند الإضافة
    openCartBtn.style.transform = "scale(1.2)";
    setTimeout(() => openCartBtn.style.transform = "scale(1)", 200);
}

// --- وظيفة تحديث الواجهة ---
function updateUI() {
    badgeCount.innerText = cart.length;
    cartCountDisplay.innerText = cart.length;
    
    total = cart.reduce((sum, item) => sum + item.price, 0);
    totalPriceElement.innerText = total.toLocaleString();

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">سلة المشتريات فارغة حالياً.</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items:center; margin-bottom: 15px; border-bottom: 1px solid #f9f9f9; padding-bottom: 10px;">
                <div>
                    <h4 style="font-size: 14px; margin:0;">${item.name}</h4>
                    <span style="color: #d4a373;">${item.price} ج.م</span>
                </div>
                <i class="fas fa-trash" style="cursor:pointer; color: #ff4757;" onclick="removeFromCart(${index})"></i>
            </div>
        `).join('');
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateUI();
}

// --- 2. الربط بالسيرفر (الباك اند) لإرسال الأوردر ---
checkoutBtn.onclick = async () => {
    if (cart.length === 0) {
        alert("السلة فارغة يا فنان! اختار لبس الأول.");
        return;
    }

    // تجهيز شكل الزرار أثناء الإرسال
    checkoutBtn.innerText = "جاري الحفظ في MongoDB...";
    checkoutBtn.style.opacity = "0.7";
    checkoutBtn.disabled = true;

    // تجهيز البيانات
    const orderData = {
        "order_id": "#" + Math.floor(Math.random() * 100000),
        "items": cart.map(i => i.name).join(' - '),
        "total": total + " ج.م",
        "date": new Date().toLocaleString('ar-EG')
    };

    try {
        // إرسال البيانات لسيرفر الـ Node.js
        const response = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (response.ok) {
            alert("🎉 مبروك! الأوردر سجلناه في MongoDB بنجاح.");
            
            // تصفير السلة بعد النجاح
            cart = [];
            updateUI();
            closeCartFunc();
        } else {
            throw new Error(result.message || 'فشل في إرسال الطلب');
        }

    } catch (error) {
        console.error('Fetch Error:', error);
        alert("❌ السيرفر مش شغال! افتح الـ Terminal وشغل (node server.js)");
    } finally {
        // إعادة الزرار لحالته الطبيعية
        checkoutBtn.innerText = "إتمام عملية الشراء";
        checkoutBtn.style.opacity = "1";
        checkoutBtn.disabled = false;
    }
};