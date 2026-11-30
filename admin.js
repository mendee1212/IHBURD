
import { auth, db, storage } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";


// ==================================
// ADMIN CONFIG
// ==================================

// Authentication дээрх өөрийн UID-г энд бич.

const ADMIN_UID = "ЭНД_ӨӨРИЙН_UID";


// ==================================
// ELEMENTS
// ==================================

const loginScreen = document.getElementById("loginScreen");

const dashboard = document.getElementById("dashboard");

const loginForm = document.getElementById("loginForm");

const loginError = document.getElementById("loginError");

const logoutButton = document.getElementById("logoutButton");

const productForm = document.getElementById("productForm");

const productList = document.getElementById("productList");

const orderList = document.getElementById("orderList");

let products = [];

let orders = [];

let currentFilter = "all";

let unsubscribeProducts = null;

let unsubscribeOrders = null;


// ==================================
// HELPERS
// ==================================

function money(value) {

    return Number(value || 0).toLocaleString("mn-MN") + " ₮";

}


function showError(error) {

    console.error(error);

    alert(error.message || "Алдаа гарлаа.");

}


function stopListeners() {

    if (unsubscribeProducts) {
        unsubscribeProducts();
        unsubscribeProducts = null;
    }

    if (unsubscribeOrders) {
        unsubscribeOrders();
        unsubscribeOrders = null;
    }

}


// ==================================
// LOGIN
// ==================================

loginForm.addEventListener("submit", async event => {

    event.preventDefault();

    loginError.textContent = "";

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    try {

        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        if (result.user.uid !== ADMIN_UID) {

            await signOut(auth);

            throw new Error("Танд админы эрх байхгүй байна.");

        }

    } catch (error) {

        loginError.textContent =
            error.message === "Танд админы эрх байхгүй байна."
                ? error.message
                : "Имэйл эсвэл нууц үг буруу байна.";

    }

});


// ==================================
// AUTH STATE
// ==================================

onAuthStateChanged(auth, async user => {

    stopListeners();

    if (user && user.uid === ADMIN_UID) {

        loginScreen.hidden = true;

        dashboard.hidden = false;

        startListeners();

    } else {

        dashboard.hidden = true;

        loginScreen.hidden = false;

        if (user) {
            await signOut(auth);
        }

    }

});


// ==================================
// LOGOUT
// ==================================

logoutButton.addEventListener("click", async () => {

    stopListeners();

    await signOut(auth);

});


// ==================================
// FIRESTORE REALTIME
// ==================================

function startListeners() {

    const productQuery = query(
        collection(db, "products"),
        orderBy("createdAt", "desc")
    );

    unsubscribeProducts = onSnapshot(
        productQuery,
        snapshot => {

            products = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            renderProducts();

            renderStats();

        },
        showError
    );


    const orderQuery = query(
        collection(db, "orders"),
        orderBy("createdAt", "desc")
    );

    unsubscribeOrders = onSnapshot(
        orderQuery,
        snapshot => {

            orders = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            renderOrders();

            renderStats();

        },
        showError
    );

}


// ==================================
// STATISTICS
// ==================================

function renderStats() {

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(order => order.status === "pending").length;

    document.getElementById("totalProducts").textContent =
        products.length;

    const revenue = orders
        .filter(order => order.status === "completed")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

    document.getElementById("totalRevenue").textContent =
        money(revenue);

}


// ==================================
// ADD PRODUCT FORM
// ==================================

document.getElementById("addProductButton").addEventListener(
    "click",
    () => {

        productForm.reset();

        document.getElementById("productId").value = "";

        document.getElementById("productFormTitle").textContent =
            "ШИНЭ ГУТАЛ НЭМЭХ";

        document.getElementById("productActive").checked = true;

        productForm.hidden = false;

        productForm.scrollIntoView({
            behavior: "smooth"
        });

    }
);


document.getElementById("cancelProduct").addEventListener(
    "click",
    () => {

        productForm.hidden = true;

        productForm.reset();

    }
);


// ==================================
// SAVE / EDIT PRODUCT
// ==================================

productForm.addEventListener("submit", async event => {

    event.preventDefault();

    const saveButton = productForm.querySelector(
        'button[type="submit"]'
    );

    saveButton.disabled = true;

    saveButton.textContent = "ХАДГАЛЖ БАЙНА...";

    try {

        const id = document.getElementById("productId").value;

        const name = document.getElementById("productName").value.trim();

        const price = Number(
            document.getElementById("productPrice").value
        );

        const description = document.getElementById(
            "productDescription"
        ).value.trim();

        const sizes = document.getElementById("productSizes")
            .value.split(",")
            .map(size => size.trim())
            .filter(Boolean);

        const imageFile = document.getElementById(
            "productImage"
        ).files[0];

        let image = document.getElementById(
            "productImageUrl"
        ).value.trim();

        if (!name || !Number.isFinite(price) || price <= 0) {

            throw new Error("Нэр болон үнийг зөв оруулна уу.");

        }

        // UPLOAD IMAGE

        if (imageFile) {

            if (!imageFile.type.startsWith("image/")) {
                throw new Error("Зөвхөн зураг сонгоно уу.");
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                throw new Error("Зургийн хэмжээ 5MB-аас бага байх ёстой.");
            }

            const imageRef = ref(
                storage,
                "products/" + Date.now() + "_" + imageFile.name
            );

            await uploadBytes(imageRef, imageFile);

            image = await getDownloadURL(imageRef);

        }

        if (!image) {

            throw new Error("Гутлын зураг оруулна уу.");

        }

        const productData = {

            name,

            price,

            description,

            sizes,

            image,

            active: document.getElementById("productActive").checked,

            updatedAt: serverTimestamp()

        };

        if (id) {

            await updateDoc(
                doc(db, "products", id),
                productData
            );

            alert("Бүтээгдэхүүн шинэчлэгдлээ.");

        } else {

            await addDoc(
                collection(db, "products"),
                {
                    ...productData,
                    createdAt: serverTimestamp()
                }
            );

            alert("Шинэ бүтээгдэхүүн нэмэгдлээ.");

        }

        productForm.reset();

        productForm.hidden = true;

    } catch (error) {

        showError(error);

    } finally {

        saveButton.disabled = false;

        saveButton.textContent = "ХАДГАЛАХ";

    }

});


// ==================================
// RENDER PRODUCTS
// ==================================

function renderProducts() {

    productList.replaceChildren();

    if (products.length === 0) {

        productList.innerHTML =
            '<p class="empty">Бүтээгдэхүүн байхгүй байна.</p>';

        return;

    }

    products.forEach(product => {

        const row = document.createElement("div");

        row.className = "product-row";

        const image = document.createElement("img");

        image.src = product.image || "";

        image.alt = product.name || "Product";

        const info = document.createElement("div");

        info.className = "product-info";

        const title = document.createElement("h3");

        title.textContent = product.name;

        const price = document.createElement("p");

        price.textContent = money(product.price);

        const visibility = document.createElement("p");

        visibility.textContent =
            product.active ? "Сайт дээр харагдаж байгаа" : "Нуугдсан";

        info.append(title, price, visibility);

        const actions = document.createElement("div");

        actions.className = "product-actions";

        const edit = document.createElement("button");

        edit.textContent = "ЗАСАХ";

        edit.addEventListener("click", () => editProduct(product));

        const remove = document.createElement("button");

        remove.textContent = "УСТГАХ";

        remove.className = "delete-button";

        remove.addEventListener("click", () => deleteProduct(product));

        actions.append(edit, remove);

        row.append(image, info, actions);

        productList.appendChild(row);

    });

}


// ==================================
// EDIT PRODUCT
// ==================================

function editProduct(product) {

    document.getElementById("productId").value = product.id;

    document.getElementById("productName").value = product.name || "";

    document.getElementById("productPrice").value = product.price || "";

    document.getElementById("productDescription").value =
        product.description || "";

    document.getElementById("productSizes").value =
        (product.sizes || []).join(",");

    document.getElementById("productImageUrl").value =
        product.image || "";

    document.getElementById("productActive").checked =
        product.active !== false;

    document.getElementById("productImage").value = "";

    document.getElementById("productFormTitle").textContent =
        "БҮТЭЭГДЭХҮҮН ЗАСАХ";

    productForm.hidden = false;

    productForm.scrollIntoView({
        behavior: "smooth"
    });

}


// ==================================
// DELETE PRODUCT
// ==================================

async function deleteProduct(product) {

    const confirmed = confirm(
        product.name + " бүтээгдэхүүнийг устгах уу?"
    );

    if (!confirmed) return;

    try {

        await deleteDoc(
            doc(db, "products", product.id)
        );

        alert("Бүтээгдэхүүн устгагдлаа.");

    } catch (error) {

        showError(error);

    }

}


// ==================================
// ORDER FILTER
// ==================================

document.querySelectorAll("[data-filter]").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderOrders();

    });

});


// ==================================
// RENDER ORDERS
// ==================================

function renderOrders() {

    orderList.replaceChildren();

    const filtered = currentFilter === "all"
        ? orders
        : orders.filter(order => order.status === currentFilter);

    if (filtered.length === 0) {

        orderList.innerHTML =
            '<p class="empty">Захиалга байхгүй байна.</p>';

        return;

    }

    filtered.forEach(order => {

        const card = document.createElement("div");

        card.className = "order-card";

        const title = document.createElement("h3");

        title.textContent = "ЗАХИАЛГА #" + order.id.slice(0, 8);

        const customer = document.createElement("p");

        customer.textContent =
            "Харилцагч: " + (order.customerName || "—");

        const phone = document.createElement("p");

        phone.textContent =
            "Утас: " + (order.phone || "—");

        const address = document.createElement("p");

        address.textContent =
            "Хаяг: " + (order.address || "—");

        const items = document.createElement("p");

        items.textContent = "Бүтээгдэхүүн: " +
            (order.items || []).map(item =>
                `${item.name} / ${item.size || "—"} x ${item.quantity}`
            ).join(", ");

        const total = document.createElement("p");

        total.textContent = "Нийт үнэ: " + money(order.total);

        const status = document.createElement("p");

        const statusNames = {
            pending: "Шинэ",
            confirmed: "Баталгаажсан",
            completed: "Хүргэгдсэн",
            cancelled: "Цуцлагдсан"
        };

        status.textContent =
            "Төлөв: " + (statusNames[order.status] || order.status);

        const actions = document.createElement("div");

        actions.className = "order-actions";

        const select = document.createElement("select");

        const options = [
            ["pending", "Шинэ"],
            ["confirmed", "Баталгаажсан"],
            ["completed", "Хүргэгдсэн"],
            ["cancelled", "Цуцлагдсан"]
        ];

        options.forEach(([value, label]) => {

            const option = document.createElement("option");

            option.value = value;

            option.textContent = label;

            select.appendChild(option);

        });

        select.value = order.status || "pending";

        const save = document.createElement("button");

        save.textContent = "ТӨЛӨВ ХАДГАЛАХ";

        save.addEventListener("click", async () => {

            await changeOrderStatus(order.id, select.value);

        });

        actions.append(select, save);

        card.append(
            title,
            customer,
            phone,
            address,
            items,
            total,
            status,
            actions
        );

        orderList.appendChild(card);

    });

}


// ==================================
// CHANGE ORDER STATUS
// ==================================

async function changeOrderStatus(id, status) {

    try {

        await updateDoc(
            doc(db, "orders", id),
            {
                status,
                updatedAt: serverTimestamp()
            }
        );

        alert("Захиалгын төлөв шинэчлэгдлээ.");

    } catch (error) {

        showError(error);

    }

}

console.log("IH BURD ADMIN READY");
