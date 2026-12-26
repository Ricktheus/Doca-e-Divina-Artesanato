/**
 * =====================================================================
 * INTERATIVIDADE DO CATÁLOGO — DOCA & DIVINA ARTESANATO
 * =====================================================================
 */
document.addEventListener("DOMContentLoaded", () => {
  const config = window.DOCA_DIVINA_CONFIG || {};
  const products = window.DOCA_DIVINA_PRODUCTS || [];
  const kits = window.DOCA_DIVINA_KITS || [];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const WA_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .38.01.55.02.18.01.42-.07.65.49.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z"/></svg>';

  const PORTA_CELULAR_SVG = `
    <div class="artisan-placeholder">
      <svg width="112" height="122" viewBox="0 0 112 122" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="26" y="10" width="60" height="94" rx="7" fill="#C9986B" stroke="#4A2E1B" stroke-width="2.5"/>
        <line x1="26" y1="40" x2="86" y2="40" stroke="#A67449" stroke-width="1.5" stroke-dasharray="3 3"/>
        <line x1="26" y1="74" x2="86" y2="74" stroke="#A67449" stroke-width="1.5" stroke-dasharray="3 3"/>
        <rect x="18" y="96" width="76" height="14" rx="4" fill="#8C5932" stroke="#4A2E1B" stroke-width="2.5"/>
        <circle cx="56" cy="48" r="7" fill="#C95B6B"/>
        <circle cx="48" cy="43" r="5" fill="#FAF5ED"/>
        <circle cx="64" cy="43" r="5" fill="#FAF5ED"/>
        <circle cx="48" cy="54" r="5" fill="#FAF5ED"/>
        <circle cx="64" cy="54" r="5" fill="#FAF5ED"/>
        <circle cx="56" cy="48" r="4.5" fill="#D99B26"/>
        <path d="M56 58V82" stroke="#4A6B4E" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M56 68C48 66 44 61 44 61C44 61 48 73 56 71Z" fill="#4A6B4E"/>
        <path d="M56 72C64 70 68 65 68 65C68 65 64 77 56 75Z" fill="#4A6B4E"/>
      </svg>
      <span>Desenhos exclusivos pintados à mão (23 × 10 cm) · Peça fotos dos modelos disponíveis no WhatsApp</span>
    </div>
  `;

  function formatBRL(value) {
    return Number(value).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = String(config.whatsappNumber || "").replace(/\D/g, "");
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function buildPictureHtml(jpgPath, alt, opts = {}) {
    const {
      sizes = "(max-width: 600px) 92vw, (max-width: 1040px) 46vw, 380px",
      position = "",
      lazy = true,
      thumbOnly = false
    } = opts;
    const base = String(jpgPath).replace(/\.jpe?g$/i, "");
    const isJpg = base !== jpgPath;
    const styleAttr = position ? ` style="object-position:${escapeAttr(position)};"` : "";
    const loadingAttr = lazy ? ' loading="lazy"' : "";
    const imgTag = `<img src="${escapeAttr(jpgPath)}" alt="${escapeAttr(alt)}"${loadingAttr} decoding="async"${styleAttr}>`;
    if (!isJpg) return imgTag;

    const srcset = thumbOnly
      ? `${base}-sm.webp`
      : `${base}-sm.webp 720w, ${base}.webp 1400w`;
    const sizesAttr = thumbOnly ? "" : ` sizes="${escapeAttr(sizes)}"`;
    return `<picture><source type="image/webp" srcset="${escapeAttr(srcset)}"${sizesAttr}>${imgTag}</picture>`;
  }

  // Configurar links globais de WhatsApp e Instagram
  document.querySelectorAll(".js-wa-general").forEach((el) => {
    el.href = buildWhatsAppUrl(config.defaultWhatsappMessage || "Olá!");
  });

  const igHandle = (config.instagramHandle || "docaedivina.artesanato").replace(/^@/, "");
  document.querySelectorAll(".js-ig-handle").forEach((el) => {
    el.textContent = igHandle;
  });
  document.querySelectorAll(".js-ig-link").forEach((el) => {
    el.href = `https://instagram.com/${igHandle}`;
  });

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Alternador de Tema (Claro / Escuro)
  const themeToggle = document.getElementById("theme-toggle");
  const metaColorScheme = document.getElementById("meta-color-scheme");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist = false) {
    const isDark = theme === "dark";
    const resolved = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);

    if (metaColorScheme) metaColorScheme.setAttribute("content", resolved);
    if (metaThemeColor) metaThemeColor.setAttribute("content", isDark ? "#1B130E" : "#B8532F");

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema escuro");
      const labelEl = themeToggle.querySelector(".theme-toggle-label");
      if (labelEl) labelEl.textContent = isDark ? "Claro" : "Escuro";
    }

    if (persist) {
      try {
        localStorage.setItem("doca-divina-theme", resolved);
      } catch (e) {
        // Ignora erro caso localStorage esteja bloqueado
      }
    }
  }

  let initialTheme = document.documentElement.getAttribute("data-theme") || "light";
  try {
    const saved = localStorage.getItem("doca-divina-theme");
    if (saved === "dark" || saved === "light") initialTheme = saved;
  } catch (e) {}
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  // Cabeçalho compacto ao rolar
  const siteHeader = document.getElementById("site-header") || document.querySelector(".site-header");
  if (siteHeader) {
    const updateHeaderScroll = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    updateHeaderScroll();
    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  }

  // Menu mobile
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  function closeMobileMenu() {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
    document.addEventListener("click", (event) => {
      if (navLinks.classList.contains("open") && siteHeader && !siteHeader.contains(event.target)) {
        closeMobileMenu();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });
  }

  // Renderização do Catálogo
  const productsGrid = document.getElementById("products-grid");
  const catalogCount = document.getElementById("catalog-count");
  let activeFilter = { type: "category", value: "all" };

  function renderProducts(animateCards = false) {
    if (!productsGrid) return;

    const filtered = products.filter((item) => {
      if (activeFilter.value === "all") return true;
      if (activeFilter.type === "category") {
        if (activeFilter.value === "madeira") {
          return item.category === "casa" || item.category === "porteiras";
        }
        if (activeFilter.value === "barro") {
          return item.category === "barro-120" || item.category === "barro-90";
        }
        return item.category === activeFilter.value;
      }
      if (activeFilter.type === "line") return item.line === activeFilter.value;
      return true;
    });

    if (catalogCount) {
      catalogCount.textContent =
        filtered.length === 1
          ? "1 peça exibida"
          : `${filtered.length} peças exibidas`;
    }

    const useStagger = animateCards && !prefersReducedMotion.matches;

    productsGrid.innerHTML = filtered
      .map((product, index) => {
        const waMsg = `Olá! Vim pelo site da Doca & Divina Artesanato e tenho interesse na peça: *${product.shortName}* (${formatBRL(product.price)}). Está disponível em Goiânia?`;
        const mediaHtml = product.image
          ? buildPictureHtml(product.image, product.alt, {
              position: product.imagePosition || "",
              lazy: true
            })
          : PORTA_CELULAR_SVG;

        const enterClass = useStagger ? " is-entering" : "";
        const staggerStyle = useStagger ? ` style="--stagger-i:${Math.min(index, 8)};"` : "";

        return `
          <article class="product-card${enterClass}" data-product-id="${product.id}"${staggerStyle}>
            <div class="product-media js-open-modal" data-id="${product.id}" role="button" tabindex="0" aria-label="Ver detalhes de ${escapeAttr(product.name)}">
              ${mediaHtml}
              <div class="product-badges">
                <span class="badge-tag">${product.badge}</span>
                <span class="badge-line ${product.line}">${product.lineLabel}</span>
              </div>
            </div>
            <div class="product-content">
              <span class="product-cat">${product.categoryLabel}</span>
              <h3 class="product-title js-open-modal" data-id="${product.id}" tabindex="0" role="button"><span class="product-title-text">${product.name}</span></h3>
              <p class="product-meta">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                ${product.dimensions}
              </p>
              <div class="product-price-row">
                <div class="product-price">${formatBRL(product.price)}</div>
                <span class="product-price-note">${product.priceNote}</span>
              </div>
              <div class="product-actions">
                <a href="${buildWhatsAppUrl(waMsg)}" class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">
                  ${WA_ICON_SVG}
                  Pedir no WhatsApp
                </a>
                <button type="button" class="btn btn-outline js-open-modal" data-id="${product.id}">
                  Detalhes
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Filtros do catálogo com transição suave
  const filterButtons = document.querySelectorAll("#category-filters .filter-btn");
  function setFilter(type, value) {
    if (activeFilter.type === type && activeFilter.value === value) return;
    activeFilter = { type, value };

    filterButtons.forEach((btn) => {
      const match = btn.dataset.filterType === type && btn.dataset.filter === value;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-pressed", String(match));
    });

    if (typeof document.startViewTransition === "function" && !prefersReducedMotion.matches) {
      document.startViewTransition(() => renderProducts(false));
    } else {
      renderProducts(true);
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setFilter(btn.dataset.filterType, btn.dataset.filter);
    });
  });

  // Links das duas linhas que já filtram o catálogo
  document.querySelectorAll(".js-select-line").forEach((link) => {
    link.addEventListener("click", () => {
      const targetLine = link.dataset.line;
      if (targetLine) setFilter("line", targetLine);
    });
  });

  // Renderização dos Kits
  const kitsGrid = document.getElementById("kits-grid");
  if (kitsGrid) {
    kitsGrid.innerHTML = kits
      .map((kit, idx) => {
        const waMsg = `Olá! Vim pelo site da Doca & Divina Artesanato e gostaria de pedir o *${kit.name}* (${formatBRL(kit.price)}) para entrega em Goiânia!`;
        const pictureHtml = buildPictureHtml(kit.image, kit.name, { lazy: true });
        return `
          <article class="kit-card reveal" style="--reveal-delay: ${idx * 70}ms;">
            <div class="kit-header-img">
              ${pictureHtml}
              <span class="kit-ribbon">${kit.tag}</span>
            </div>
            <div class="kit-body">
              <h3>${kit.name}</h3>
              <p>${kit.description}</p>
              <ul class="kit-list">
                ${kit.items.map((item) => `<li>${item}</li>`).join("")}
              </ul>
              <div class="kit-pricing">
                <span class="kit-old">${formatBRL(kit.originalPrice)}</span>
                <span class="kit-new">${formatBRL(kit.price)}</span>
              </div>
              <a href="${buildWhatsAppUrl(waMsg)}" class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">
                ${WA_ICON_SVG}
                Quero este Kit no WhatsApp
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Acordeão FAQ suave
  document.querySelectorAll("#duvidas .faq-item").forEach((details) => {
    const summary = details.querySelector("summary");
    const answer = details.querySelector(".faq-answer");
    if (!summary || !answer) return;

    let anim = null;
    summary.addEventListener("click", (event) => {
      if (prefersReducedMotion.matches || typeof answer.animate !== "function") return;
      event.preventDefault();

      if (anim) {
        anim.cancel();
        anim = null;
      }

      if (details.open) {
        const startHeight = answer.scrollHeight;
        anim = answer.animate(
          [
            { maxHeight: `${startHeight}px`, opacity: 1, paddingBottom: "22px" },
            { maxHeight: "0px", opacity: 0, paddingBottom: "0px" }
          ],
          { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
        anim.onfinish = () => {
          details.open = false;
          anim = null;
        };
      } else {
        details.open = true;
        const endHeight = answer.scrollHeight;
        anim = answer.animate(
          [
            { maxHeight: "0px", opacity: 0, paddingBottom: "0px" },
            { maxHeight: `${endHeight}px`, opacity: 1, paddingBottom: "22px" }
          ],
          { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        anim.onfinish = () => {
          anim = null;
        };
      }
    });
  });

  // Modal de Produto + Personalização Dinâmica
  const modalBackdrop = document.getElementById("product-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalMedia = document.getElementById("modal-media-container");
  const modalCaption = document.getElementById("modal-caption");
  const modalThumbs = document.getElementById("modal-thumbs");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalPrice = document.getElementById("modal-price");
  const modalSpecs = document.getElementById("modal-specs");
  const modalDesc = document.getElementById("modal-desc");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalOptionsBox = document.getElementById("modal-options-box");
  const modalLineSelector = document.getElementById("modal-line-selector");
  const modalCustomWrap = document.getElementById("modal-custom-wrap");
  const customNameInput = document.getElementById("custom-name-input");
  const modalWaBtn = document.getElementById("modal-wa-btn");

  let currentProduct = null;
  let selectedLineText = "";
  let lastFocusedTrigger = null;

  function updateModalWhatsAppAndPrice() {
    if (!currentProduct || !modalWaBtn) return;
    const customText =
      currentProduct.personalizable && customNameInput
        ? customNameInput.value.trim()
        : "";
    const activePrice =
      customText && currentProduct.customPrice
        ? currentProduct.customPrice
        : currentProduct.price;

    if (modalPrice) {
      modalPrice.textContent = formatBRL(activePrice);
    }

    let msg = `Olá! Vim pelo site da Doca & Divina Artesanato e gostaria de pedir: *${currentProduct.shortName}*`;
    if (currentProduct.allowLineChoice && selectedLineText) {
      msg += ` | Estilo preferido: *${selectedLineText}*`;
    }
    if (customText) {
      msg += ` | Texto personalizado no telhadinho: *"${customText}"*`;
    }
    msg += ` (${formatBRL(activePrice)}). Quais opções vocês têm em Goiânia?`;

    modalWaBtn.href = buildWhatsAppUrl(msg);
  }

  function renderModalGallery(product) {
    if (!modalMedia || !modalThumbs || !modalCaption) return;
    if (!product.image) {
      modalMedia.innerHTML = PORTA_CELULAR_SVG;
      modalCaption.textContent = "Cada porta-celular é pintado com um desenho diferente pela Dona Divina.";
      modalThumbs.innerHTML = "";
      return;
    }

    const gallery =
      product.gallery && product.gallery.length
        ? product.gallery
        : [{ src: product.image, caption: product.name }];

    function setActiveSlide(index) {
      const slide = gallery[index] || gallery[0];
      modalMedia.innerHTML = buildPictureHtml(slide.src, product.alt, {
        sizes: "(max-width: 860px) 92vw, 440px",
        position: product.imagePosition || "",
        lazy: false
      });
      modalCaption.textContent = slide.caption || "";
      modalThumbs.querySelectorAll(".modal-thumb").forEach((tb, idx) => {
        tb.classList.toggle("active", idx === index);
      });
    }

    if (gallery.length > 1) {
      modalThumbs.innerHTML = gallery
        .map(
          (slide, idx) => `
          <button type="button" class="modal-thumb ${idx === 0 ? "active" : ""}" data-slide="${idx}" aria-label="Ver foto ${idx + 1}">
            ${buildPictureHtml(slide.src, "", { lazy: false, thumbOnly: true })}
          </button>
        `
        )
        .join("");
      modalThumbs.querySelectorAll(".modal-thumb").forEach((tb) => {
        tb.addEventListener("click", () => setActiveSlide(Number(tb.dataset.slide)));
      });
    } else {
      modalThumbs.innerHTML = "";
    }

    setActiveSlide(0);
  }

  function openProductModal(productId, triggerEl = null) {
    const product = products.find((p) => p.id === productId);
    if (!product || !modalBackdrop) return;

    lastFocusedTrigger = triggerEl || document.activeElement;
    currentProduct = product;
    selectedLineText =
      product.line === "cores" ? "Linha Cores da Divina" : "Linha Raiz (Rústico)";

    modalCategory.textContent = `${product.categoryLabel} · ${product.lineLabel}`;
    modalTitle.textContent = product.name;
    modalSpecs.innerHTML = `
      <span class="spec-chip"><strong>Tamanho:</strong> ${product.dimensions}</span>
      <span class="spec-chip"><strong>Material:</strong> ${product.material}</span>
    `;
    modalDesc.textContent = product.description;
    modalHighlights.innerHTML = (product.highlights || [])
      .map((h) => `<li>${h}</li>`)
      .join("");

    renderModalGallery(product);

    const hasOptions = Boolean(product.allowLineChoice || product.personalizable);
    modalOptionsBox.hidden = !hasOptions;
    modalLineSelector.hidden = !product.allowLineChoice;
    modalCustomWrap.hidden = !product.personalizable;

    if (customNameInput) customNameInput.value = "";

    modalLineSelector.querySelectorAll(".line-choice-btn").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.choice === selectedLineText);
    });

    updateModalWhatsAppAndPrice();

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeProductModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  if (modalLineSelector) {
    modalLineSelector.querySelectorAll(".line-choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedLineText = btn.dataset.choice;
        modalLineSelector.querySelectorAll(".line-choice-btn").forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
        updateModalWhatsAppAndPrice();
      });
    });
  }

  if (customNameInput) {
    customNameInput.addEventListener("input", updateModalWhatsAppAndPrice);
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".js-open-modal");
    if (trigger && trigger.dataset.id) {
      openProductModal(trigger.dataset.id, trigger);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalBackdrop && modalBackdrop.classList.contains("open")) {
      closeProductModal();
      return;
    }
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.classList &&
      event.target.classList.contains("js-open-modal") &&
      event.target.dataset.id
    ) {
      event.preventDefault();
      openProductModal(event.target.dataset.id, event.target);
    }
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProductModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeProductModal();
    });
  }

  // Render inicial
  renderProducts(false);

  // Animação suave de entrada ao rolar
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }
});
