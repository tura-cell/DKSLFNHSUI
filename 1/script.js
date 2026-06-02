// script.js
document.addEventListener('DOMContentLoaded', () => {

    // ===== CART STATE =====
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    updateCartBadge();

    // ===== MODAL SYSTEM =====
    function createModal(title, content) {
        // удаляем старую модалку, если есть
        const old = document.querySelector('.modal-overlay');
        if (old) old.remove();

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal-window">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">✕</button>
                </div>
                <div class="modal-body">${content}</div>
            </div>
        `;
        document.body.appendChild(overlay);

        // анимация появления
        requestAnimationFrame(() => overlay.classList.add('visible'));

        // закрытие
        const close = () => {
            overlay.classList.remove('visible');
            setTimeout(() => overlay.remove(), 300);
        };
        overlay.querySelector('.modal-close').addEventListener('click', close);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close();
        });

        return overlay;
    }

    // ===== TOAST NOTIFICATIONS =====
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('visible'));

        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ===== CART FUNCTIONS =====
    function updateCartBadge() {
        document.querySelectorAll('.btn-cart').forEach(btn => {
            btn.textContent = `🛒 Корзина (${cart.length})`;
        });
    }

    function addToCart(item) {
        cart.push(item);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();
        showToast(`«${item.name}» добавлен в корзину!`);
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();
        openCartModal();
    }

    function openCartModal() {
        let content;
        if (cart.length === 0) {
            content = `
                <div style="text-align:center; padding:40px 20px;">
                    <div style="font-size:64px; margin-bottom:16px;">🛒</div>
                    <p style="color:#b8b8cc;">Корзина пуста</p>
                </div>
            `;
        } else {
            const total = cart.reduce((sum, i) => sum + i.price, 0);
            content = `
                <div class="cart-items">
                    ${cart.map((item, idx) => `
                        <div class="cart-item">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="cart-item-info">
                                <h4>${item.name}</h4>
                                <span class="cart-item-price">${item.price.toLocaleString('ru')} ₽</span>
                            </div>
                            <button class="cart-remove" data-idx="${idx}">✕</button>
                        </div>
                    `).join('')}
                </div>
                <div class="cart-total">
                    <span>Итого:</span>
                    <strong>${total.toLocaleString('ru')} ₽</strong>
                </div>
                <button class="btn-primary" style="width:100%; margin-top:16px;" id="checkout-btn">Оформить заказ</button>
            `;
        }

        const modal = createModal('Корзина', content);

        modal.querySelectorAll('.cart-remove').forEach(btn => {
            btn.addEventListener('click', () => removeFromCart(+btn.dataset.idx));
        });

        const checkout = modal.querySelector('#checkout-btn');
        if (checkout) {
            checkout.addEventListener('click', () => {
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartBadge();
                modal.querySelector('.modal-close').click();
                showToast('Заказ оформлен! Данные отправлены на email.');
            });
        }
    }

    // ===== CART BUTTON =====
    document.querySelectorAll('.btn-cart').forEach(btn => {
        btn.addEventListener('click', openCartModal);
    });

    // ===== LOGIN BUTTON =====
    document.querySelectorAll('.btn-login').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = createModal('Вход в аккаунт', `
                <form class="login-form">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" required placeholder="example@mail.com">
                    </div>
                    <div class="form-group">
                        <label>Пароль</label>
                        <input type="password" required placeholder="••••••••">
                    </div>
                    <button type="submit" class="btn-primary" style="width:100%;">Войти</button>
                    <p style="text-align:center; margin-top:16px; color:#b8b8cc; font-size:14px;">
                        Нет аккаунта? <a href="#" style="color:#8a63ff;">Регистрация</a>
                    </p>
                </form>
            `);

            modal.querySelector('.login-form').addEventListener('submit', (e) => {
                e.preventDefault();
                modal.querySelector('.modal-close').click();
                showToast('Вы успешно вошли!');
            });
        });
    });

    // ===== BUY BUTTONS =====
    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.account-card');
            const name = card.querySelector('h3').textContent;
            const priceText = card.querySelector('.price').textContent;
            const price = parseInt(priceText.replace(/\D/g, ''), 10);
            const image = card.querySelector('img').src;

            addToCart({ name, price, image });
        });
    });

    // ===== FILTER BUTTONS =====
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.textContent.trim().toLowerCase();
            const cards = document.querySelectorAll('.account-card');

            cards.forEach(card => {
                if (filter === 'все') {
                    card.style.display = '';
                } else {
                    const text = card.textContent.toLowerCase();
                    card.style.display = text.includes(filter) ? '' : 'none';
                }
            });

            showToast(`Фильтр: ${btn.textContent}`);
        });
    });

    // ===== HERO BUTTONS =====
    document.querySelectorAll('.hero-buttons .btn-primary').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.accounts')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    document.querySelectorAll('.hero-buttons .btn-secondary').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.features')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // ===== LOAD MORE =====
    const loadMoreBtn = document.querySelector('.btn-load-more');
    if (loadMoreBtn) {
        const extraAccounts = [
            { name: 'Warframe Veteran', desc: 'MR30, все варфреймы, премиум', price: 2799, seed: 'warframe' },
            { name: 'Destiny 2', desc: 'Все DLC, экзотическое оружие', price: 3599, seed: 'destiny' },
            { name: 'EA FC 24', desc: 'Division 1, топ-состав', price: 1999, seed: 'fifa' },
            { name: 'Overwatch 2', desc: 'Grandmaster, легендарные скины', price: 2499, seed: 'overwatch' },
            { name: 'Roblox Premium', desc: 'Robux, редкие предметы', price: 999, seed: 'roblox' },
            { name: 'Battlefield 2042', desc: 'Все Battle Pass, прокачка', price: 1799, seed: 'battlefield' },
            { name: 'Cyberpunk 2077', desc: 'Лицензия + Phantom Liberty', price: 2299, seed: 'cyberpunk' },
            { name: 'Elden Ring', desc: 'NG+7, все боссы пройдены', price: 1599, seed: 'eldenring' }
        ];

        let loaded = 0;
        loadMoreBtn.addEventListener('click', () => {
            const grid = document.querySelector('.accounts-grid');
            const portion = extraAccounts.slice(loaded, loaded + 4);

            if (portion.length === 0) {
                showToast('Больше нет доступных аккаунтов', 'info');
                loadMoreBtn.disabled = true;
                loadMoreBtn.textContent = 'Это все аккаунты';
                return;
            }

            portion.forEach(acc => {
                const card = document.createElement('div');
                card.className = 'account-card';
                card.innerHTML = `
                    <img src="https://picsum.photos/seed/${acc.seed}/400/250" alt="${acc.name}">
                    <div class="card-content">
                        <h3>${acc.name}</h3>
                        <p class="card-desc">${acc.desc}</p>
                        <div class="card-meta">
                            <span class="rating">⭐ 4.7</span>
                            <span class="sales">📦 ${Math.floor(Math.random()*300)} продаж</span>
                        </div>
                        <div class="card-footer">
                            <span class="price">${acc.price.toLocaleString('ru')} ₽</span>
                            <button class="btn-buy">Купить</button>
                        </div>
                    </div>
                `;
                grid.appendChild(card);

                card.querySelector('.btn-buy').addEventListener('click', () => {
                    addToCart({
                        name: acc.name,
                        price: acc.price,
                        image: `https://picsum.photos/seed/${acc.seed}/400/250`
                    });
                });
            });

            loaded += 4;
            showToast(`Загружено ещё ${portion.length} аккаунтов`);
        });
    }

    // ===== CONTACT FORM =====
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = contactForm.querySelector('input[type="text"]').value;
            if (!name.trim()) {
                showToast('Пожалуйста, заполните все поля', 'error');
                return;
            }
            contactForm.reset();
            showToast(`Спасибо, ${name}! Мы свяжемся с вами в ближайшее время.`);
        });
    }

    // ===== FAQ ITEMS =====
    document.querySelectorAll('.faq-item').forEach(item => {
        const answer = item.querySelector('p');
        answer.style.maxHeight = '0';
        answer.style.overflow = 'hidden';
        answer.style.transition = 'max-height 0.4s, margin 0.4s';
        answer.style.margin = '0';
        item.style.cursor = 'pointer';

        item.addEventListener('click', () => {
            const isOpen = item.classList.toggle('open');
            if (isOpen) {
                answer.style.maxHeight = answer.scrollHeight + 'px';
                answer.style.marginTop = '12px';
            } else {
                answer.style.maxHeight = '0';
                answer.style.marginTop = '0';
            }
        });
    });

    // ===== SOCIAL LINKS =====
    const socialUrls = {
        'TG': 'https://t.me/accountshop',
        'VK': 'https://vk.com/accountshop',
        'DC': 'https://discord.gg/accountshop'
    };
    document.querySelectorAll('.socials a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const platform = link.textContent.trim();
            showToast(`Открываем ${platform}...`);
            // window.open(socialUrls[platform], '_blank');
        });
    });

    // ===== FOOTER LINKS (плавная прокрутка для якорей) =====
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

});
