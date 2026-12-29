// Dữ liệu mô phỏng 12 mẫu quần áo (lưu vào localStorage để F5 không bị mất)
const defaultProducts = [
    { id: 1, name: "Áo thun basic cotton", category: "Áo", price: 180000, size: "M", color: "Đen", stock: 12, reserved: 0, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop" },
    { id: 2, name: "Áo sơ mi oxford", category: "Áo", price: 290000, size: "L", color: "Trắng", stock: 8, reserved: 0, image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=300&fit=crop" },
    { id: 3, name: "Áo hoodie nỉ bông", category: "Áo", price: 380000, size: "L", color: "Xám", stock: 7, reserved: 0, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=300&fit=crop" },
    { id: 4, name: "Áo khoác denim unisex", category: "Áo", price: 450000, size: "M", color: "Xanh đậm", stock: 5, reserved: 0, image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&h=300&fit=crop" },
    { id: 5, name: "Quần jeans ống đứng", category: "Quần", price: 350000, size: "30", color: "Xanh nhạt", stock: 9, reserved: 0, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=300&fit=crop" },
    { id: 6, name: "Quần tây công sở", category: "Quần", price: 320000, size: "29", color: "Đen", stock: 6, reserved: 0, image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=300&fit=crop" },
    { id: 7, name: "Quần short kaki năng động", category: "Quần", price: 210000, size: "M", color: "Be", stock: 10, reserved: 0, image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400&h=300&fit=crop" },
    { id: 8, name: "Quần jogger thể thao", category: "Quần", price: 260000, size: "L", color: "Xám đậm", stock: 8, reserved: 0, image: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400&h=300&fit=crop" },
    { id: 9, name: "Váy chữ A dáng dài", category: "Váy", price: 310000, size: "S", color: "Be", stock: 7, reserved: 0, image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=300&fit=crop" },
    { id: 10, name: "Váy hoa nhí vintage", category: "Váy", price: 340000, size: "M", color: "Trắng kem", stock: 6, reserved: 0, image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=300&fit=crop" },
    { id: 11, name: "Chân váy xếp ly ngắn", category: "Váy", price: 230000, size: "S", color: "Đen", stock: 11, reserved: 0, image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=300&fit=crop" },
    { id: 12, name: "Đầm công sở thanh lịch", category: "Váy", price: 420000, size: "M", color: "Xanh navy", stock: 5, reserved: 0, image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=300&fit=crop" }
];

let products = JSON.parse(localStorage.getItem("fs_products_v3")) || defaultProducts;
let orders = JSON.parse(localStorage.getItem("fs_orders_v3")) || [];
let cart = JSON.parse(localStorage.getItem("fs_cart_v3")) || [];

function saveState() {
    localStorage.setItem("fs_products_v3", JSON.stringify(products));
    localStorage.setItem("fs_orders_v3", JSON.stringify(orders));
    localStorage.setItem("fs_cart_v3", JSON.stringify(cart));
}

function formatVND(num) {
    return Number(num).toLocaleString("vi-VN") + " đ";
}

function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    setTimeout(() => t.classList.add("hidden"), 2500);
}

// Chuyển vai trò (Khách hàng / NV bán hàng / NV kho / NV đóng gói / Admin)
function switchRole(role) {
    document.querySelectorAll(".role-view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${role}`).classList.add("active");
    renderAll();
}

// Hiển thị danh sách sản phẩm cho khách hàng
function renderProducts() {
    const q = document.getElementById("search-input").value.trim().toLowerCase();
    const cat = document.getElementById("category-filter").value;
    const container = document.getElementById("product-list");

    const filtered = products.filter(p => {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCat = cat === "all" || p.category === cat;
        return matchName && matchCat;
    });

    const countEl = document.getElementById("product-total-count");
    if (countEl) countEl.textContent = filtered.length;

    if (filtered.length === 0) {
        container.innerHTML = "<p>Không tìm thấy sản phẩm phù hợp.</p>";
        return;
    }

    container.innerHTML = filtered.map(p => {
        const available = p.stock - p.reserved;
        const imgSrc = p.image || "https://via.placeholder.com/400x300?text=No+Image";
        return `
            <div class="card">
                <div>
                    <img src="${imgSrc}" alt="${p.name}" class="card-img" loading="lazy">
                    <span class="card-badge">${p.category}</span>
                    <h3>${p.name}</h3>
                    <p class="meta">Size: <strong>${p.size}</strong> | Màu: <strong>${p.color}</strong></p>
                    <p class="meta">Có thể bán: <strong>${available}</strong> (Tồn: ${p.stock}, Giữ: ${p.reserved})</p>
                </div>
                <div>
                    <p class="price">${formatVND(p.price)}</p>
                    <button class="btn-primary full-width" ${available <= 0 ? "disabled" : ""} onclick="addToCart(${p.id})">
                        ${available <= 0 ? "Hết hàng" : "Thêm vào giỏ"}
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

// Giỏ hàng
function addToCart(productId) {
    const p = products.find(item => item.id === productId);
    if (!p) return;
    const available = p.stock - p.reserved;
    const existing = cart.find(c => c.id === productId);

    if (existing) {
        if (existing.qty + 1 > available) {
            showToast("Không đủ số lượng hàng có thể bán!");
            return;
        }
        existing.qty += 1;
    } else {
        if (available < 1) {
            showToast("Sản phẩm đã hết hàng!");
            return;
        }
        cart.push({ id: p.id, name: p.name, size: p.size, color: p.color, price: p.price, qty: 1 });
    }
    saveState();
    updateCartBadge();
    showToast(`Đã thêm "${p.name}" vào giỏ`);
}

function updateCartBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById("cart-count").textContent = totalQty;
}

function openCart() {
    renderCart();
    document.getElementById("cart-modal").classList.remove("hidden");
}

function closeCart() {
    document.getElementById("cart-modal").classList.add("hidden");
}

function renderCart() {
    const wrap = document.getElementById("cart-items");
    if (cart.length === 0) {
        wrap.innerHTML = "<p>Giỏ hàng đang trống.</p>";
        document.getElementById("cart-total-price").textContent = "0 đ";
        return;
    }
    let total = 0;
    wrap.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="cart-item-row">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>Size ${item.size} | ${item.color} | ${formatVND(item.price)} x ${item.qty}</small>
                </div>
                <button class="btn-danger" onclick="removeFromCart(${item.id})">Xóa</button>
            </div>
        `;
    }).join("");
    document.getElementById("cart-total-price").textContent = formatVND(total);
}

function removeFromCart(productId) {
    cart = cart.filter(c => c.id !== productId);
    saveState();
    updateCartBadge();
    renderCart();
}

// Đặt hàng COD (BR02)
function placeOrder(e) {
    e.preventDefault();
    if (cart.length === 0) {
        showToast("Giỏ hàng đang trống!");
        return;
    }
    const name = document.getElementById("order-name").value.trim();
    const phone = document.getElementById("order-phone").value.trim();
    const address = document.getElementById("order-address").value.trim();

    if (!name || !phone || !address) {
        showToast("Vui lòng nhập đầy đủ thông tin nhận hàng!");
        return;
    }

    for (const item of cart) {
        const p = products.find(pr => pr.id === item.id);
        if (!p || item.qty > (p.stock - p.reserved)) {
            showToast(`Sản phẩm ${item.name} không đủ tồn kho!`);
            return;
        }
    }

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const newOrder = {
        code: "DH" + String(orders.length + 1).padStart(3, "0"),
        createdAt: new Date().toLocaleString("vi-VN"),
        customerName: name,
        phone,
        address,
        items: [...cart],
        total,
        status: "Chờ xác nhận",
        paymentStatus: "Chưa thanh toán",
        exported: false
    };

    orders.unshift(newOrder);
    cart = [];
    saveState();
    document.getElementById("checkout-form").reset();
    closeCart();
    renderAll();
    showToast(`Đặt hàng thành công! Mã đơn: ${newOrder.code}`);
}

function toggleMyOrders() {
    document.getElementById("my-orders-section").classList.toggle("hidden");
    renderCustomerOrders();
}

function statusBadge(status) {
    if (status === "Hoàn tất") return `<span class="status-tag status-done">${status}</span>`;
    if (status === "Đã hủy" || status === "Từ chối" || status === "Giao không thành công") {
        return `<span class="status-tag status-cancel">${status}</span>`;
    }
    return `<span class="status-tag status-wait">${status}</span>`;
}

// Khách hàng xem đơn
function renderCustomerOrders() {
    const el = document.getElementById("customer-orders-list");
    if (orders.length === 0) {
        el.innerHTML = "<p>Bạn chưa đặt đơn hàng nào.</p>";
        return;
    }
    el.innerHTML = `<table>
        <thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th>Tổng tiền</th><th>Trạng thái đơn</th><th>Thanh toán</th></tr></thead>
        <tbody>
            ${orders.map(o => `<tr>
                <td><strong>${o.code}</strong></td>
                <td>${o.createdAt}</td>
                <td>${formatVND(o.total)}</td>
                <td>${statusBadge(o.status)}</td>
                <td>${o.paymentStatus}</td>
            </tr>`).join("")}
        </tbody>
    </table>`;
}

// NV Bán hàng xác nhận / hủy / xác nhận thu tiền COD
function renderSalesOrders() {
    const wrap = document.getElementById("sales-orders-list");
    if (orders.length === 0) {
        wrap.innerHTML = "<p style='padding:16px'>Chưa có đơn hàng nào.</p>";
        return;
    }
    wrap.innerHTML = `<table>
        <thead><tr><th>Mã đơn</th><th>Khách nhận</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
            ${orders.map(o => {
                let actions = "";
                if (o.status === "Chờ xác nhận") {
                    actions = `
                        <button class="btn-success" onclick="confirmOrder('${o.code}')">Xác nhận & giữ hàng</button>
                        <button class="btn-danger" onclick="cancelOrder('${o.code}')">Từ chối</button>
                    `;
                } else if (o.status === "Đang giao hàng") {
                    actions = `<button class="btn-success" onclick="confirmPayment('${o.code}')">Xác nhận đã thu COD</button>`;
                } else {
                    actions = `<span>${o.paymentStatus}</span>`;
                }
                return `<tr>
                    <td><strong>${o.code}</strong></td>
                    <td>${o.customerName}<br><small>${o.phone}</small></td>
                    <td>${o.items.map(i => `${i.name} (${i.size}/${i.color}) x${i.qty}`).join("<br>")}</td>
                    <td>${formatVND(o.total)}</td>
                    <td>${statusBadge(o.status)}</td>
                    <td>${actions}</td>
                </tr>`;
            }).join("")}
        </tbody>
    </table>`;
}

function confirmOrder(code) {
    const o = orders.find(x => x.code === code);
    if (!o) return;
    for (const item of o.items) {
        const p = products.find(pr => pr.id === item.id);
        if (!p || item.qty > (p.stock - p.reserved)) {
            showToast(`Không đủ tồn kho cho ${item.name}!`);
            return;
        }
    }
    o.items.forEach(item => {
        const p = products.find(pr => pr.id === item.id);
        p.reserved += item.qty;
    });
    o.status = "Đã xác nhận";
    saveState();
    renderAll();
    showToast(`Đã xác nhận và giữ hàng cho đơn ${code}`);
}

function cancelOrder(code) {
    const o = orders.find(x => x.code === code);
    if (!o) return;
    if (o.status !== "Chờ xác nhận" && !o.exported) {
        o.items.forEach(item => {
            const p = products.find(pr => pr.id === item.id);
            if (p) p.reserved = Math.max(0, p.reserved - item.qty);
        });
    }
    o.status = "Từ chối";
    o.paymentStatus = "Không thu tiền";
    saveState();
    renderAll();
    showToast(`Đã từ chối đơn ${code}`);
}

function confirmPayment(code) {
    const o = orders.find(x => x.code === code);
    if (!o) return;
    o.paymentStatus = "Đã thanh toán";
    o.status = "Hoàn tất";
    saveState();
    renderAll();
    showToast(`Đã thu tiền và hoàn tất đơn ${code}`);
}

// NV Kho: nhập kho & ghi xuất kho (BR04)
function renderWarehouse() {
    const inv = document.getElementById("inventory-table-wrap");
    inv.innerHTML = `<table>
        <thead><tr><th>Sản phẩm</th><th>Biến thể</th><th>Tồn kho</th><th>Đang giữ</th><th>Khả dụng</th><th>Nhập hàng</th></tr></thead>
        <tbody>
            ${products.map(p => `<tr>
                <td>${p.name}</td>
                <td>${p.size} / ${p.color}</td>
                <td>${p.stock}</td>
                <td>${p.reserved}</td>
                <td><strong>${p.stock - p.reserved}</strong></td>
                <td><button class="btn-primary" onclick="restock(${p.id})">+5 chiếc</button></td>
            </tr>`).join("")}
        </tbody>
    </table>`;

    const expWrap = document.getElementById("warehouse-export-list");
    const needExport = orders.filter(o => o.status === "Đã đóng gói");
    if (needExport.length === 0) {
        expWrap.innerHTML = "<p style='padding:16px'>Không có đơn đã đóng gói nào chờ xuất kho.</p>";
        return;
    }
    expWrap.innerHTML = `<table>
        <thead><tr><th>Mã đơn</th><th>Sản phẩm</th><th>Trạng thái xuất</th><th>Thao tác</th></tr></thead>
        <tbody>
            ${needExport.map(o => `<tr>
                <td><strong>${o.code}</strong></td>
                <td>${o.items.map(i => `${i.name} x${i.qty}`).join(", ")}</td>
                <td>${o.exported ? "Đã xuất kho" : "Chưa xuất"}</td>
                <td>${o.exported ? "—" : `<button class="btn-success" onclick="exportOrder('${o.code}')">Ghi xuất kho</button>`}</td>
            </tr>`).join("")}
        </tbody>
    </table>`;
}

function restock(productId) {
    const p = products.find(x => x.id === productId);
    if (!p) return;
    p.stock += 5;
    saveState();
    renderAll();
    showToast(`Đã nhập thêm 5 "${p.name}"`);
}

function exportOrder(code) {
    const o = orders.find(x => x.code === code);
    if (!o || o.exported) {
        showToast("Đơn này đã được xuất kho trước đó!");
        return;
    }
    o.items.forEach(item => {
        const p = products.find(pr => pr.id === item.id);
        if (p) {
            p.stock = Math.max(0, p.stock - item.qty);
            p.reserved = Math.max(0, p.reserved - item.qty);
        }
    });
    o.exported = true;
    saveState();
    renderAll();
    showToast(`Đã ghi xuất kho cho đơn ${code}`);
}

// NV Đóng gói (BR05)
function renderPackingOrders() {
    const wrap = document.getElementById("packing-orders-list");
    const list = orders.filter(o => ["Đã xác nhận", "Đang chuẩn bị", "Đã đóng gói"].includes(o.status));
    if (list.length === 0) {
        wrap.innerHTML = "<p style='padding:16px'>Không có đơn nào cần chuẩn bị hoặc bàn giao.</p>";
        return;
    }
    wrap.innerHTML = `<table>
        <thead><tr><th>Mã đơn</th><th>Sản phẩm</th><th>Trạng thái</th><th>Kho xuất</th><th>Thao tác</th></tr></thead>
        <tbody>
            ${list.map(o => {
                let action = "";
                if (o.status === "Đã xác nhận") {
                    action = `<button class="btn-primary" onclick="updatePackStatus('${o.code}','Đang chuẩn bị')">Bắt đầu soạn</button>`;
                } else if (o.status === "Đang chuẩn bị") {
                    action = `<button class="btn-success" onclick="updatePackStatus('${o.code}','Đã đóng gói')">Xác nhận đã đóng gói</button>`;
                } else if (o.status === "Đã đóng gói") {
                    action = o.exported
                        ? `<button class="btn-success" onclick="updatePackStatus('${o.code}','Đang giao hàng')">Bàn giao vận chuyển</button>`
                        : `<small>Chờ kho ghi xuất</small>`;
                }
                return `<tr>
                    <td><strong>${o.code}</strong></td>
                    <td>${o.items.map(i => `${i.name} (${i.size}/${i.color}) x${i.qty}`).join("<br>")}</td>
                    <td>${statusBadge(o.status)}</td>
                    <td>${o.exported ? "Đã xuất" : "Chưa xuất"}</td>
                    <td>${action}</td>
                </tr>`;
            }).join("")}
        </tbody>
    </table>`;
}

function updatePackStatus(code, nextStatus) {
    const o = orders.find(x => x.code === code);
    if (!o) return;
    if (nextStatus === "Đang giao hàng" && !o.exported) {
        showToast("Chưa ghi xuất kho, không được bàn giao!");
        return;
    }
    o.status = nextStatus;
    saveState();
    renderAll();
    showToast(`Đơn ${code} → ${nextStatus}`);
}

// Admin: Thống kê doanh thu (BR11) & thêm sản phẩm
function renderAdmin() {
    const completed = orders.filter(o => o.status === "Hoàn tất" && o.paymentStatus === "Đã thanh toán");
    const revenue = completed.reduce((sum, o) => sum + o.total, 0);

    document.getElementById("stat-total-orders").textContent = orders.length;
    document.getElementById("stat-completed-orders").textContent = completed.length;
    document.getElementById("stat-revenue").textContent = formatVND(revenue);

    const wrap = document.getElementById("admin-orders-list");
    if (orders.length === 0) {
        wrap.innerHTML = "<p style='padding:16px'>Chưa có đơn hàng nào.</p>";
        return;
    }
    wrap.innerHTML = `<table>
        <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái đơn</th><th>Thanh toán</th></tr></thead>
        <tbody>
            ${orders.map(o => `<tr>
                <td><strong>${o.code}</strong></td>
                <td>${o.customerName}</td>
                <td>${formatVND(o.total)}</td>
                <td>${statusBadge(o.status)}</td>
                <td>${o.paymentStatus}</td>
            </tr>`).join("")}
        </tbody>
    </table>`;
}

function addProduct(e) {
    e.preventDefault();
    const imgInput = document.getElementById("new-image").value.trim();
    const newProd = {
        id: Date.now(),
        name: document.getElementById("new-name").value.trim(),
        category: document.getElementById("new-category").value,
        price: Number(document.getElementById("new-price").value),
        size: document.getElementById("new-size").value.trim(),
        color: document.getElementById("new-color").value.trim(),
        stock: Number(document.getElementById("new-stock").value),
        reserved: 0,
        image: imgInput || "https://via.placeholder.com/400x300?text=No+Image"
    };
    products.push(newProd);
    saveState();
    e.target.reset();
    renderAll();
    showToast(`Đã thêm sản phẩm "${newProd.name}"`);
}

function renderAll() {
    updateCartBadge();
    renderProducts();
    renderCustomerOrders();
    renderSalesOrders();
    renderWarehouse();
    renderPackingOrders();
    renderAdmin();
}

renderAll();
