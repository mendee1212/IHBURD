
/* =====================================
   IHBURD — MAIN JAVASCRIPT
   8 PRODUCTS / NO DRAG / NO ANIMATION
===================================== */


// 1. PRODUCTS

const products = [
    {
        id: 1,
        name: "ИХ БҮРД — ЗАГВАР 01",
        price: 250000,
        image: "images/boot1.png",
        description: "Гар хийцийн чанартай арьсан гутал."
    },
    {
        id: 2,
        name: "ИХ БҮРД — ЗАГВАР 02",
        price: 280000,
        image: "images/boot2.png",
        description: "Өдөр тутмын хэрэглээнд тохиромжтой гар хийцийн гутал."
    },
    {
        id: 3,
        name: "ИХ БҮРД — ЗАГВАР 03",
        price: 320000,
        image: "images/boot3.png",
        description: "Үндэсний хэв маяг шингэсэн арьсан гутал."
    },
    {
        id: 4,
        name: "ИХ БҮРД — ЗАГВАР 04",
        price: 260000,
        image: "images/boot4.png",
        description: "Чанартай материал, нарийн гар хийц."
    },
    {
        id: 5,
        name: "ИХ БҮРД — ЗАГВАР 05",
        price: 300000,
        image: "images/boot5.png",
        description: "Захиалгаар размер сонгох боломжтой."
    },
    {
        id: 6,
        name: "ИХ БҮРД — ЗАГВАР 06",
        price: 350000,
        image: "images/boot6.png",
        description: "Их Бүрдийн гар хийцийн онцгой загвар."
    },
    {
        id: 7,
        name: "ИХ БҮРД — ЗАГВАР 07",
        price: 300000,
        image: "images/boot7.png",
        description: "Гар хийцийн чанартай арьсан гутал."
    },
    {
        id: 8,
        name: "ИХ БҮРД — ЗАГВАР 08",
        price: 320000,
        image: "images/boot8.png",
        description: "Өвөрмөц хийцтэй, чанартай арьсан гутал."
    }
];


// 2. VARIABLES

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("ihburdCart")) || [];
    if (!Array.isArray(cart)) cart = [];
} catch {
    cart = [];
}

let currentProduct = null;
let selectedSize = null;


// 3. ELEMENTS

const modal = document.getElementById("productModal");

const cartOverlay = document.getElementById("cartOverlay");


// 4. PRICE FORMAT

function money(price) {
    return Number(price).toLocaleString("mn-MN") + " ₮";
}


// 5. OPEN PRODUCT

document.querySelectorAll(".floating-product").forEach(item => {

    item.addEventListener("click", () => {

        const id = Number(item.dataset.id);

        const product = products.find(p => p.id === id);

        if (!product) return;

        currentProduct = product;

        openProduct(product);

    });

});


// 6. PRODUCT DETAILS

function openProduct(product) {

    document.getElementById("detailImage").src = product.image;

    document.getElementById("detailName").textContent = product.name;

    document.getElementById("detailPrice").textContent = money(product.price);

    document.getElementById("detailDescription").textContent =
        product.description;

    selectedSize = null;

    document.querySelectorAll("#sizes button").forEach(button => {
        button.classList.remove("selected");
    });

    modal.classList.add("active");

}


// 7. CLOSE PRODUCT

document.getElementById("closeModal").addEventListener("click", () => {

    modal.classList.remove("active");

});

modal.addEventListener("click", event => {

    if (event.target === modal) {
        modal.classList.remove("active");
    }

});


// 8. SELECT SIZE

document.querySelectorAll("#sizes button").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll("#sizes button").forEach(size => {
            size.classList.remove("selected");
        });

        button.classList.add("selected");

        selectedSize = button.textContent.trim();

    });

});


// 9. ADD TO CART BUTTON

document.getElementById("orderButton").addEventListener("click", () => {

    if (!currentProduct) return;

    if (!selectedSize) {

        alert("Гутлын размер сонгоно уу!");

        return;

    }

    addToCart(currentProduct, selectedSize);

    modal.classList.remove("active");

    showToast("САГСАНД НЭМЭГДЛЭЭ ✓");

});


// 10. ADD TO CART FUNCTION

function addToCart(product, size) {

    const existing = cart.find(item =>
        item.id === product.id &&
        item.size === size
    );

    if (existing) {

        existing.quantity++;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size,
            quantity: 1
        });

    }

    saveCart();

    renderCart();

}


// 11. SAVE CART

function saveCart() {

    localStorage.setItem("ihburdCart", JSON.stringify(cart));

}


// 12. RENDER CART

function renderCart() {

    const container = document.getElementById("cartItems");

    container.innerHTML = "";

    let total = 0;

    let count = 0;

    cart.forEach((item, index) => {

        total += item.price * item.quantity;

        count += item.quantity;

        const div = document.createElement("div");

        div.className = "cart-item";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.name;

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.textContent = item.name;

        const size = document.createElement("p");
        size.textContent = "Размер: " + item.size;

        const quantity = document.createElement("p");
        quantity.textContent = "Тоо ширхэг: " + item.quantity;

        const price = document.createElement("p");
        price.textContent = money(item.price * item.quantity);

        const remove = document.createElement("button");
        remove.textContent = "УСТГАХ";

        remove.addEventListener("click", () => {

            cart.splice(index, 1);

            saveCart();

            renderCart();

        });

        info.append(name, size, quantity, price, remove);

        div.append(img, info);

        container.appendChild(div);

    });

    document.getElementById("cartCount").textContent = count;

    document.getElementById("totalPrice").textContent = money(total);

}


// 13. OPEN CART

document.getElementById("cartOpen").addEventListener("click", () => {

    cartOverlay.classList.add("active");

});


// 14. CLOSE CART

document.getElementById("closeCart").addEventListener("click", () => {

    cartOverlay.classList.remove("active");

});

cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {

        cartOverlay.classList.remove("active");

    }

});


// 15. TOAST NOTIFICATION

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("active");

    setTimeout(() => {

        toast.classList.remove("active");

    }, 2200);

}


// 16. FACEBOOK MESSENGER ORDER

function sendOrder() {

    if (cart.length === 0) {

        alert("Таны сагс хоосон байна!");

        return;

    }

    let message = "Сайн байна уу? Их Бүрдээс дараах гутлуудыг захиалах гэсэн юм:\n\n";

    cart.forEach(item => {

        message +=
            item.name + "\n" +
            "Размер: " + item.size + "\n" +
            "Тоо: " + item.quantity + "\n" +
            "Үнэ: " + money(item.price * item.quantity) + "\n\n";

    });

    const total = cart.reduce((sum, item) => {

        return sum + item.price * item.quantity;

    }, 0);

    message += "Нийт үнэ: " + money(total);

    // Захиалгын мэдээллийг хуулна
    if (navigator.clipboard && navigator.clipboard.writeText) {

        navigator.clipboard.writeText(message).then(() => {

            alert("Захиалгын мэдээлэл хууллаа. Messenger дээр paste хийгээд илгээнэ үү!");

        }).catch(() => {

            alert(message);

        });

    } else {

        alert(message);

    }

    // Facebook Messenger нээх
    window.open(
        "https://m.me/ihburd",
        "_blank"
    );

}


// 17. CHECKOUT BUTTON

document.getElementById("cartOrder").addEventListener("click", sendOrder);


// 18. NEWSLETTER

document.getElementById("newsletter").addEventListener("submit", event => {

    event.preventDefault();

    alert("Баярлалаа! Бүртгэл амжилттай.");

    event.target.reset();

});


// 19. INITIALIZE

renderCart();

console.log("IH BURD WEBSITE READY ✓");
console.log("8 products loaded ✓");
console.log("Drag disabled ✓");
console.log("Floating animation disabled ✓");
