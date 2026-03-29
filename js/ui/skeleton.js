// Skeleton loading states

const SkeletonLoader = (() => {
  function createCardSkeleton() {
    return `
      <div class="skeleton-card">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-text"></div>
        <div class="skeleton-line skeleton-text" style="width: 80%;"></div>
        <div class="skeleton-line skeleton-text" style="width: 60%;"></div>
      </div>
    `;
  }

  function createStatSkeleton() {
    return `
      <div class="skeleton-stat">
        <div class="skeleton-circle"></div>
        <div class="skeleton-line skeleton-text"></div>
      </div>
    `;
  }

  function createChartSkeleton() {
    return `
      <div class="skeleton-chart">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-chart-bars">
          <div class="skeleton-bar" style="height: 60%;"></div>
          <div class="skeleton-bar" style="height: 80%;"></div>
          <div class="skeleton-bar" style="height: 40%;"></div>
          <div class="skeleton-bar" style="height: 90%;"></div>
          <div class="skeleton-bar" style="height: 70%;"></div>
        </div>
      </div>
    `;
  }

  function createListSkeleton(count = 5) {
    return Array(count).fill(0).map(() => `
      <div class="skeleton-list-item">
        <div class="skeleton-circle" style="width: 40px; height: 40px;"></div>
        <div style="flex: 1;">
          <div class="skeleton-line skeleton-text"></div>
          <div class="skeleton-line skeleton-text" style="width: 70%;"></div>
        </div>
      </div>
    `).join('');
  }

  function showSkeleton(containerId, type = 'card', count = 1) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let skeletonHTML = '';
    
    switch (type) {
      case 'card':
        skeletonHTML = Array(count).fill(0).map(() => createCardSkeleton()).join('');
        break;
      case 'stat':
        skeletonHTML = Array(count).fill(0).map(() => createStatSkeleton()).join('');
        break;
      case 'chart':
        skeletonHTML = createChartSkeleton();
        break;
      case 'list':
        skeletonHTML = createListSkeleton(count);
        break;
    }

    container.innerHTML = `<div class="skeleton-container">${skeletonHTML}</div>`;
  }

  function hideSkeleton(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const skeleton = container.querySelector('.skeleton-container');
    if (skeleton) {
      skeleton.classList.add('fade-out');
      setTimeout(() => skeleton.remove(), 300);
    }
  }

  return {
    showSkeleton,
    hideSkeleton,
    createCardSkeleton,
    createStatSkeleton,
    createChartSkeleton,
    createListSkeleton
  };
})();

window.SkeletonLoader = SkeletonLoader;
