// Canvas rendering and animations - Enhanced version

const CanvasRenderer = (() => {
  let canvas = null;
  let ctx = null;
  let scale = 1;
  let particles = [];
  let animationFrame = null;
  let backgroundCache = null;
  let isAnimating = false;

  function init(canvasElement) {
    canvas = canvasElement;
    if (!canvas) {
      console.error('Canvas element not found');
      return false;
    }
    
    ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      console.error('Could not get canvas context');
      return false;
    }
    
    resizeCanvas();
    window.addEventListener('resize', debounce(() => {
      resizeCanvas();
      backgroundCache = null; // Invalidate cache on resize
    }, 250));
    
    return true;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    const container = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    
    const width = container.clientWidth || 800;
    const height = Math.max(container.clientHeight, 500);

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    // Reset transform and apply scale
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    scale = dpr;
  }

  function render(gardenState) {
    if (!ctx || !canvas) return;

    const width = canvas.width / scale;
    const height = canvas.height / scale;

    // Use cached background if available
    if (!backgroundCache) {
      backgroundCache = createBackgroundCache(width, height);
    }
    
    // Draw cached background
    if (backgroundCache) {
      ctx.drawImage(backgroundCache, 0, 0);
    } else {
      drawBackground(width, height);
    }
    
    // Draw plants with shadows
    if (gardenState && gardenState.plants && gardenState.plants.length > 0) {
      drawPlants(gardenState.plants, height);
    } else {
      drawEmptyGardenMessage(width, height);
    }
    
    // Draw particles
    if (particles.length > 0) {
      drawParticles();
      if (!isAnimating) {
        isAnimating = true;
        animationFrame = requestAnimationFrame(() => {
          render(gardenState);
        });
      }
    } else {
      isAnimating = false;
    }
  }

  function createBackgroundCache(width, height) {
    const cacheCanvas = document.createElement('canvas');
    cacheCanvas.width = width;
    cacheCanvas.height = height;
    const cacheCtx = cacheCanvas.getContext('2d');
    
    // Sky with clouds
    const skyGradient = cacheCtx.createLinearGradient(0, 0, 0, height * 0.55);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(0.5, '#B0E0E6');
    skyGradient.addColorStop(1, '#E0F6FF');
    cacheCtx.fillStyle = skyGradient;
    cacheCtx.fillRect(0, 0, width, height * 0.55);
    
    // Draw simple clouds
    drawClouds(cacheCtx, width, height);
    
    // Grass with texture
    const grassGradient = cacheCtx.createLinearGradient(0, height * 0.55, 0, height * 0.9);
    grassGradient.addColorStop(0, '#8bc34a');
    grassGradient.addColorStop(0.5, '#7cb342');
    grassGradient.addColorStop(1, '#689f38');
    cacheCtx.fillStyle = grassGradient;
    cacheCtx.fillRect(0, height * 0.55, width, height * 0.35);
    
    // Add grass texture
    drawGrassTexture(cacheCtx, width, height);
    
    // Soil
    const soilGradient = cacheCtx.createLinearGradient(0, height * 0.9, 0, height);
    soilGradient.addColorStop(0, '#8b7355');
    soilGradient.addColorStop(1, '#6d5a47');
    cacheCtx.fillStyle = soilGradient;
    cacheCtx.fillRect(0, height * 0.9, width, height * 0.1);
    
    return cacheCanvas;
  }

  function drawClouds(context, width, height) {
    context.fillStyle = 'rgba(255, 255, 255, 0.6)';
    
    // Cloud 1
    drawCloud(context, width * 0.2, height * 0.15, 60);
    // Cloud 2
    drawCloud(context, width * 0.6, height * 0.25, 50);
    // Cloud 3
    drawCloud(context, width * 0.85, height * 0.1, 45);
  }

  function drawCloud(context, x, y, size) {
    context.beginPath();
    context.arc(x, y, size * 0.5, 0, Math.PI * 2);
    context.arc(x + size * 0.4, y, size * 0.4, 0, Math.PI * 2);
    context.arc(x - size * 0.4, y, size * 0.4, 0, Math.PI * 2);
    context.arc(x, y - size * 0.3, size * 0.35, 0, Math.PI * 2);
    context.fill();
  }

  function drawGrassTexture(context, width, height) {
    context.strokeStyle = 'rgba(106, 150, 56, 0.3)';
    context.lineWidth = 1;
    
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * width;
      const y = height * 0.55 + Math.random() * (height * 0.35);
      const h = 5 + Math.random() * 10;
      
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + (Math.random() - 0.5) * 3, y - h);
      context.stroke();
    }
  }

  function drawBackground(width, height) {
    // Fallback if cache fails
    const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.55);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, width, height * 0.55);

    ctx.fillStyle = '#7cb342';
    ctx.fillRect(0, height * 0.55, width, height * 0.35);

    ctx.fillStyle = '#8b7355';
    ctx.fillRect(0, height * 0.9, width, height * 0.1);
  }

  function drawEmptyGardenMessage(width, height) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌱 Plant your first seed!', width / 2, height * 0.7);
    ctx.font = '16px Arial';
    ctx.fillText('Open the catalog to get started', width / 2, height * 0.75);
    ctx.restore();
  }

  function drawPlants(plants, canvasHeight) {
    // Sort by y position for proper depth
    const sorted = [...plants].sort((a, b) => a.position.y - b.position.y);

    sorted.forEach(plant => {
      drawPlantShadow(plant, canvasHeight);
      drawPlant(plant);
    });
  }

  function drawPlantShadow(plant, canvasHeight) {
    const pos = plant.position;
    const groundY = canvasHeight * 0.9;
    
    // Only draw shadow if plant is on grass
    if (pos.y < groundY) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 5, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlant(plant) {
    const plantDef = PlantCatalog.getPlantById(plant.type);
    if (!plantDef) return;

    const sprite = PlantCatalog.getSpriteData(plant.stage);
    const pos = plant.position;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    switch (plant.stage) {
      case 'seed':
        drawSeed(sprite);
        break;
      case 'sprout':
        drawSprout(sprite);
        break;
      case 'growing':
        drawGrowing(sprite, plantDef);
        break;
      case 'blooming':
        drawBlooming(sprite, plantDef);
        break;
      case 'mature':
        drawMature(sprite, plantDef);
        break;
    }

    ctx.restore();
  }

  function drawSeed(sprite) {
    // Seed with subtle gradient
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, sprite.size);
    gradient.addColorStop(0, sprite.color);
    gradient.addColorStop(1, '#6d5a47');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, sprite.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(-1, -1, sprite.size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSprout(sprite) {
    // Stem
    ctx.strokeStyle = sprite.color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -sprite.size);
    ctx.stroke();
    
    // Small leaves
    ctx.fillStyle = sprite.color;
    ctx.beginPath();
    ctx.ellipse(-4, -sprite.size * 0.6, 3, 5, -Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(4, -sprite.size * 0.6, 3, 5, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGrowing(sprite, plantDef) {
    drawStem(sprite.size, 3);
    drawBud(sprite.color, sprite.size);
    drawSmallLeaves(sprite.size);
  }

  function drawBlooming(sprite, plantDef) {
    drawStem(sprite.size * 1.5, 4);
    drawLeaves(sprite.size * 1.2);
    drawFlowerEmoji(plantDef.emoji, sprite.size);
  }

  function drawMature(sprite, plantDef) {
    drawStem(sprite.size * 2, 5);
    drawLeaves(sprite.size * 1.5);
    drawFlowerEmoji(plantDef.emoji, sprite.size * 1.2);
    
    // Add glow effect for mature plants
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(0, -sprite.size * 1.2, sprite.size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStem(height, width) {
    const gradient = ctx.createLinearGradient(-width/2, 0, width/2, 0);
    gradient.addColorStop(0, '#3d7a4a');
    gradient.addColorStop(0.5, '#4a8a5f');
    gradient.addColorStop(1, '#3d7a4a');
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -height);
    ctx.stroke();
  }

  function drawBud(color, size) {
    const gradient = ctx.createRadialGradient(0, -size, 0, 0, -size, size/2);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, '#6d5a47');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, -size, size/2, size/3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSmallLeaves(size) {
    ctx.fillStyle = '#4a8a5f';
    ctx.beginPath();
    ctx.ellipse(-size * 0.4, -size * 0.5, size * 0.2, size * 0.3, -Math.PI / 3, 0, Math.PI * 2);
    ctx.ellipse(size * 0.4, -size * 0.5, size * 0.2, size * 0.3, Math.PI / 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Leaf veins
    ctx.strokeStyle = '#3d7a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, -size * 0.5);
    ctx.lineTo(-size * 0.5, -size * 0.6);
    ctx.moveTo(size * 0.4, -size * 0.5);
    ctx.lineTo(size * 0.5, -size * 0.6);
    ctx.stroke();
  }

  function drawLeaves(size) {
    ctx.fillStyle = '#4a8a5f';
    
    // Multiple leaves at different heights
    const leafPositions = [
      { x: -size * 0.5, y: -size * 0.4, angle: -Math.PI / 3 },
      { x: size * 0.5, y: -size * 0.4, angle: Math.PI / 3 },
      { x: -size * 0.6, y: -size * 0.7, angle: -Math.PI / 4 },
      { x: size * 0.6, y: -size * 0.7, angle: Math.PI / 4 }
    ];
    
    leafPositions.forEach(leaf => {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.angle);
      
      // Leaf shape
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.15, size * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Leaf vein
      ctx.strokeStyle = '#3d7a4a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.25);
      ctx.lineTo(0, size * 0.25);
      ctx.stroke();
      
      ctx.restore();
    });
  }

  function drawFlowerEmoji(emoji, size) {
    ctx.font = `${size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Shadow for emoji
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText(emoji, 0, -size);
    ctx.restore();
  }

  function drawParticles() {
    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // Gravity
      p.life -= p.decay;

      if (p.life > 0) {
        ctx.save();
        ctx.globalAlpha = p.life;
        
        if (p.sparkle) {
          drawSparkle(p.x, p.y, p.size, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
        return true;
      }
      return false;
    });
  }

  function drawSparkle(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.3, y - size * 0.3);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size * 0.3, y + size * 0.3);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size * 0.3, y + size * 0.3);
    ctx.lineTo(x - size, y);
    ctx.lineTo(x - size * 0.3, y - size * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  function animatePlanting(position) {
    // More particles with varied colors
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: position.x,
        y: position.y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 3,
        life: 1.0,
        decay: 0.015,
        color: i % 3 === 0 ? '#4a8a5f' : (i % 3 === 1 ? '#8bc34a' : '#6d5a47'),
        size: Math.random() * 5 + 2,
        sparkle: false
      });
    }
  }

  function animateGrowth(position) {
    // Sparkle particles for growth
    for (let i = 0; i < 25; i++) {
      particles.push({
        x: position.x + (Math.random() - 0.5) * 40,
        y: position.y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 2,
        vy: -2 - Math.random() * 2,
        life: 1.0,
        decay: 0.012,
        color: i % 2 === 0 ? '#ffd700' : '#e8c09a',
        size: 4 + Math.random() * 3,
        sparkle: true
      });
    }
  }

  function getPlantAtPosition(x, y, plants) {
    // Check in reverse order (top plants first)
    for (let i = plants.length - 1; i >= 0; i--) {
      const plant = plants[i];
      const dx = x - plant.position.x;
      const dy = y - plant.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Larger hit area for easier selection
      const hitRadius = plant.stage === 'mature' ? 40 : 30;
      
      if (distance < hitRadius) {
        return plant;
      }
    }
    return null;
  }

  function cleanup() {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
    particles = [];
    isAnimating = false;
    backgroundCache = null;
  }

  return {
    init,
    render,
    animatePlanting,
    animateGrowth,
    getPlantAtPosition,
    cleanup
  };
})();
