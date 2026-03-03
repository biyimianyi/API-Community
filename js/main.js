// API社区 - 主逻辑
// apishequ.online

(function() {
  'use strict';

  // ---- 状态管理 ----
  const state = {
    filter: {
      keyword: '',
      model: 'all',
      priceLevel: 'all',
      sort: 'score',
      showBlacklist: false
    }
  };

  // ---- 初始化 ----
  document.addEventListener('DOMContentLoaded', function() {
    renderStats();
    renderProviders();
    renderRankList();
    renderBlacklist();
    initFilters();
    initSearch();
  });

  // ---- 统计数字动画 ----
  function renderStats() {
    if (!window.SITE_STATS) return;
    animateNumber('stat-providers', SITE_STATS.totalProviders);
    animateNumber('stat-blacklist', SITE_STATS.blacklistCount);
    animateNumber('stat-reviews', SITE_STATS.totalReviews);
  }

  function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    let current = 0;
    const step = Math.ceil(target / 30);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 40);
  }

  // ---- 渲染服务商列表 ----
  function renderProviders() {
    const container = document.getElementById('providers-list');
    const countEl = document.getElementById('result-count');
    if (!container || !window.PROVIDERS) return;

    const filtered = getFilteredProviders();

    if (countEl) countEl.textContent = `共 ${filtered.length} 个结果`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>没有找到匹配的服务商</h3>
          <p>换个关键词试试，或者清除筛选条件</p>
        </div>`;
      return;
    }

    container.innerHTML = filtered.map(p => renderProviderCard(p)).join('');
  }

  function getFilteredProviders() {
    let list = [...PROVIDERS];
    const f = state.filter;

    // 黑名单单独处理
    if (!f.showBlacklist) {
      list = list.filter(p => p.status !== 'blacklist');
    }

    // 关键词搜索
    if (f.keyword) {
      const kw = f.keyword.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(kw) ||
        p.description.toLowerCase().includes(kw) ||
        p.tags.some(t => t.toLowerCase().includes(kw)) ||
        p.models.some(m => m.toLowerCase().includes(kw))
      );
    }

    // 模型筛选
    if (f.model !== 'all') {
      list = list.filter(p => p.models.some(m => m.toLowerCase().includes(f.model.toLowerCase())));
    }

    // 价格筛选
    if (f.priceLevel !== 'all') {
      list = list.filter(p => p.priceLevel == f.priceLevel);
    }

    // 排序
    switch (f.sort) {
      case 'score':
        list.sort((a, b) => b.score - a.score);
        break;
      case 'reviews':
        list.sort((a, b) => b.reviews - a.reviews);
        break;
      case 'price_asc':
        list.sort((a, b) => a.priceLevel - b.priceLevel);
        break;
      case 'stability':
        list.sort((a, b) => b.stability - a.stability);
        break;
    }

    // 精选优先
    list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    return list;
  }

  function renderProviderCard(p) {
    const priceLabelMap = { 1: '极低价', 2: '低价', 3: '中等', 4: '偏高' };
    const priceLabel = priceLabelMap[p.priceLevel] || '未知';

    const modelsHtml = p.models.slice(0, 4).map(m =>
      `<span class="model-tag">${m}</span>`
    ).join('') + (p.models.length > 4 ?
      `<span class="model-tag more">+${p.models.length - 4}</span>` : '');

    const tagColors = ['tag-green', 'tag-blue', 'tag-yellow', 'tag-red', 'tag-gray'];
    const tagsHtml = p.tags.map((t, i) =>
      `<span class="tag ${tagColors[i % tagColors.length]}">${t}</span>`
    ).join('');

    const payHtml = p.paymentMethods.map(pay =>
      `<span class="pay-icon">${pay}</span>`
    ).join('');

    const firstChar = p.name.charAt(0);
    const isBlacklist = p.status === 'blacklist';
    const isFeatured = p.featured && !isBlacklist;

    const visitBtn = isBlacklist
      ? `<button class="btn btn-outline" disabled style="cursor:not-allowed;opacity:0.5">已拉黑</button>`
      : `<a href="${p.url}" target="_blank" rel="noopener" class="btn btn-primary" onclick="trackClick(${p.id})">访问官网 →</a>`;

    return `
    <div class="provider-card ${isFeatured ? 'featured' : ''} ${isBlacklist ? 'blacklist' : ''}">
      <div class="card-header">
        <div class="provider-avatar" style="background:${getAvatarColor(p.id)}">${firstChar}</div>
        <div class="provider-info" style="flex:1">
          <h3><a href="${isBlacklist ? '#' : p.url}" ${isBlacklist ? '' : 'target="_blank" rel="noopener"'}>${p.name}</a></h3>
          <div class="provider-meta">
            <span class="score-badge">
              ★ ${p.score.toFixed(1)}
            </span>
            <span class="price-badge p${p.priceLevel}">${priceLabel}</span>
            <span>${p.reviews} 评价</span>
            ${p.freeTrialCredits ? '<span style="color:#10b981">✓ 有免费额度</span>' : ''}
          </div>
        </div>
      </div>
      <p class="card-desc">${p.description}</p>
      ${p.models.length > 0 ? `<div class="models-list">${modelsHtml}</div>` : ''}
      <div class="tags-list">${tagsHtml}</div>
      <div class="card-footer">
        <div>
          <div class="payment-icons">${payHtml}</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">${p.priceNote}</div>
        </div>
        <div class="card-actions">
          <button class="btn btn-outline" onclick="openReview(${p.id})">写评价</button>
          ${visitBtn}
        </div>
      </div>
    </div>`;
  }

  function getAvatarColor(id) {
    const colors = [
      'linear-gradient(135deg,#6366f1,#4f46e5)',
      'linear-gradient(135deg,#10b981,#059669)',
      'linear-gradient(135deg,#f59e0b,#d97706)',
      'linear-gradient(135deg,#ef4444,#dc2626)',
      'linear-gradient(135deg,#8b5cf6,#7c3aed)',
      'linear-gradient(135deg,#06b6d4,#0891b2)',
      'linear-gradient(135deg,#ec4899,#db2777)',
      'linear-gradient(135deg,#14b8a6,#0d9488)'
    ];
    return colors[id % colors.length];
  }

  // ---- 渲染排行榜 ----
  function renderRankList() {
    const el = document.getElementById('rank-list');
    if (!el || !window.PROVIDERS) return;

    const top5 = PROVIDERS
      .filter(p => p.status !== 'blacklist')
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    el.innerHTML = top5.map((p, i) => `
      <li class="rank-item">
        <span class="rank-num ${i < 3 ? 'top'+(i+1) : ''}">${i + 1}</span>
        <span class="rank-name">${p.name}</span>
        <span class="rank-score">★ ${p.score.toFixed(1)}</span>
      </li>`).join('');
  }

  // ---- 渲染黑名单 ----
  function renderBlacklist() {
    const el = document.getElementById('blacklist-sidebar');
    if (!el || !window.PROVIDERS) return;

    const bl = PROVIDERS.filter(p => p.status === 'blacklist');
    if (bl.length === 0) {
      el.innerHTML = '<p style="font-size:13px;color:var(--success)">暂无已知黑名单，保持警惕</p>';
      return;
    }

    el.innerHTML = bl.map(p => `
      <div class="blacklist-item">
        <span class="blacklist-dot"></span>
        <span class="blacklist-name">${p.name}</span>
        <span class="blacklist-date">已确认</span>
      </div>`).join('');
  }

  // ---- 筛选功能 ----
  function initFilters() {
    // 排序选择
    const sortEl = document.getElementById('sort-select');
    if (sortEl) {
      sortEl.addEventListener('change', function() {
        state.filter.sort = this.value;
        renderProviders();
      });
    }

    // 模型筛选
    const modelEl = document.getElementById('model-select');
    if (modelEl) {
      modelEl.addEventListener('change', function() {
        state.filter.model = this.value;
        renderProviders();
      });
    }

    // 价格按钮
    document.querySelectorAll('[data-price]').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('[data-price]').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        state.filter.priceLevel = this.dataset.price;
        renderProviders();
      });
    });

    // 显示黑名单
    const blBtn = document.getElementById('show-blacklist');
    if (blBtn) {
      blBtn.addEventListener('click', function() {
        state.filter.showBlacklist = !state.filter.showBlacklist;
        this.classList.toggle('active', state.filter.showBlacklist);
        this.textContent = state.filter.showBlacklist ? '隐藏黑名单' : '显示黑名单';
        renderProviders();
      });
    }
  }

  // ---- 搜索功能 ----
  function initSearch() {
    const searchEl = document.getElementById('search-input');
    if (!searchEl) return;

    let timer;
    searchEl.addEventListener('input', function() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.filter.keyword = this.value.trim();
        renderProviders();
      }, 200);
    });
  }

  // ---- 评价弹窗 ----
  window.openReview = function(id) {
    const provider = PROVIDERS.find(p => p.id === id);
    if (!provider) return;

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2>评价 ${provider.name}</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
        </div>
        <div style="margin-bottom:16px">
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">
            感谢参与评测！你的评价将帮助其他开发者做出更好的选择。
          </p>
          <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px">综合评分</label>
          <div id="star-rating" style="font-size:28px;cursor:pointer;letter-spacing:4px">
            <span data-star="1" class="star">☆</span>
            <span data-star="2" class="star">☆</span>
            <span data-star="3" class="star">☆</span>
            <span data-star="4" class="star">☆</span>
            <span data-star="5" class="star">☆</span>
          </div>
        </div>
        <div style="margin-bottom:16px">
          <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px">评价内容</label>
          <textarea id="review-text" placeholder="说说你的使用体验，稳定性如何？价格透明吗？客服怎么样？"
            style="width:100%;height:100px;padding:10px;border:1px solid var(--border);border-radius:8px;font-size:14px;resize:none;outline:none;font-family:inherit"></textarea>
        </div>
        <div style="margin-bottom:20px">
          <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px">标签（可多选）</label>
          <div style="display:flex;flex-wrap:wrap;gap:8px" id="tag-selector">
            ${['稳定好用','价格透明','客服响应快','新手友好','有免费额度','模型丰富','充值方便','响应速度快','跑路风险','价格不透明','客服慢','充值有坑'].map(t =>
              `<span class="filter-btn" onclick="this.classList.toggle('active')" data-tag="${t}">${t}</span>`
            ).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px">
          <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">取消</button>
          <button class="btn btn-primary" onclick="submitReview(${id})">提交评价</button>
        </div>
        <p style="font-size:12px;color:var(--text-secondary);margin-top:12px;text-align:center">
          ⚠️ 评价将公开展示，请勿包含个人信息。我们不收集您的API密钥。
        </p>
      </div>`;

    // 星星交互
    let selectedStars = 0;
    overlay.querySelectorAll('.star').forEach(star => {
      star.addEventListener('mouseover', function() {
        const n = +this.dataset.star;
        overlay.querySelectorAll('.star').forEach((s, i) => {
          s.textContent = i < n ? '★' : '☆';
          s.style.color = i < n ? '#f59e0b' : '';
        });
      });
      star.addEventListener('click', function() {
        selectedStars = +this.dataset.star;
      });
    });

    overlay.querySelector('#star-rating').addEventListener('mouseleave', function() {
      overlay.querySelectorAll('.star').forEach((s, i) => {
        s.textContent = i < selectedStars ? '★' : '☆';
        s.style.color = i < selectedStars ? '#f59e0b' : '';
      });
    });

    window._reviewStars = () => selectedStars;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) overlay.remove();
    });
  };

  window.submitReview = function(id) {
    const stars = window._reviewStars ? window._reviewStars() : 0;
    const text = document.getElementById('review-text')?.value || '';

    if (stars === 0) {
      showToast('请先选择评分 ★');
      return;
    }
    if (text.length < 10) {
      showToast('评价内容至少需要10个字');
      return;
    }

    // TODO: 提交到后端（备案后接入Supabase）
    document.querySelector('.modal-overlay')?.remove();
    showToast('✓ 感谢你的评价！审核后将公开展示');
  };

  // ---- 点击追踪 ----
  window.trackClick = function(id) {
    // TODO: 接入统计（umami/百度统计）
    console.log('click:', id);
  };

  // ---- Toast提示 ----
  window.showToast = function(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

})();
