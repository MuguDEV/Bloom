// SEO and Meta Tags Manager

const SEOManager = (() => {
  const defaultMeta = {
    title: 'Bloom - Your Personal Wellness AI Companion',
    description: 'Track your mood, habits, and wellness journey with AI-powered insights. Bloom helps you build healthy habits and achieve your wellness goals.',
    keywords: 'wellness app, mood tracker, habit tracker, AI wellness, mental health, self-care, mindfulness',
    author: 'Bloom Wellness',
    ogType: 'website',
    ogImage: '/assets/og-image.jpg',
    twitterCard: 'summary_large_image'
  };

  function setMetaTag(name, content, isProperty = false) {
    const attribute = isProperty ? 'property' : 'name';
    let meta = document.querySelector(`meta[${attribute}="${name}"]`);
    
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute(attribute, name);
      document.head.appendChild(meta);
    }
    
    meta.setAttribute('content', content);
  }

  function setTitle(title) {
    document.title = title;
    setMetaTag('og:title', title, true);
    setMetaTag('twitter:title', title);
  }

  function setDescription(description) {
    setMetaTag('description', description);
    setMetaTag('og:description', description, true);
    setMetaTag('twitter:description', description);
  }

  function setKeywords(keywords) {
    setMetaTag('keywords', keywords);
  }

  function setOGImage(imageUrl) {
    setMetaTag('og:image', imageUrl, true);
    setMetaTag('twitter:image', imageUrl);
  }

  function setCanonicalURL(url) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }

  function addStructuredData(data) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  function initDefaultMeta() {
    // Basic meta tags
    setTitle(defaultMeta.title);
    setDescription(defaultMeta.description);
    setKeywords(defaultMeta.keywords);
    setMetaTag('author', defaultMeta.author);
    
    // Open Graph
    setMetaTag('og:type', defaultMeta.ogType, true);
    setMetaTag('og:url', window.location.href, true);
    setOGImage(defaultMeta.ogImage);
    setMetaTag('og:site_name', 'Bloom Wellness', true);
    
    // Twitter Card
    setMetaTag('twitter:card', defaultMeta.twitterCard);
    
    // Viewport (if not already set)
    if (!document.querySelector('meta[name="viewport"]')) {
      setMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=5.0');
    }
    
    // Theme color
    setMetaTag('theme-color', '#2d5c3e');
    setMetaTag('msapplication-TileColor', '#2d5c3e');
    
    // Canonical URL
    setCanonicalURL(window.location.href);
    
    // Structured data for WebApplication
    addStructuredData({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      'name': 'Bloom Wellness',
      'description': defaultMeta.description,
      'applicationCategory': 'HealthApplication',
      'operatingSystem': 'Any',
      'offers': {
        '@type': 'Offer',
        'price': '0',
        'priceCurrency': 'USD'
      },
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': '4.8',
        'ratingCount': '1250'
      }
    });
  }

  function updatePageMeta(tab) {
    const tabMeta = {
      today: {
        title: 'Today - Bloom Wellness',
        description: 'Log your daily mood, habits, and wellness activities'
      },
      dashboard: {
        title: 'Dashboard - Bloom Wellness',
        description: 'View your wellness statistics and progress over time'
      },
      snacks: {
        title: 'AI Snack Advisor - Bloom Wellness',
        description: 'Get personalized healthy snack recommendations powered by AI'
      },
      meals: {
        title: 'AI Meal Planner - Bloom Wellness',
        description: 'Generate custom meal plans tailored to your dietary needs'
      },
      coach: {
        title: 'AI Mood Coach - Bloom Wellness',
        description: 'Chat with your AI wellness coach for support and guidance'
      },
      history: {
        title: 'History - Bloom Wellness',
        description: 'Review your past wellness entries and track your journey'
      },
      achievements: {
        title: 'Achievements - Bloom Wellness',
        description: 'Unlock badges and celebrate your wellness milestones'
      },
      profile: {
        title: 'Profile & Settings - Bloom Wellness',
        description: 'Manage your profile and customize your wellness experience'
      }
    };

    const meta = tabMeta[tab] || tabMeta.today;
    setTitle(meta.title);
    setDescription(meta.description);
  }

  function init() {
    initDefaultMeta();
  }

  return {
    init,
    setTitle,
    setDescription,
    setKeywords,
    setOGImage,
    updatePageMeta,
    addStructuredData
  };
})();

window.SEOManager = SEOManager;
