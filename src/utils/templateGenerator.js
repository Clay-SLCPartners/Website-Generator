// Template generator with caching and optimization
const templateCache = new Map()
const CACHE_SIZE_LIMIT = 50

// Cache management
const addToCache = (key, value) => {
  if (templateCache.size >= CACHE_SIZE_LIMIT) {
    const firstKey = templateCache.keys().next().value
    templateCache.delete(firstKey)
  }
  templateCache.set(key, value)
}

const getFromCache = (key) => {
  return templateCache.get(key)
}

// Generate cache key from form data
const generateCacheKey = (formData) => {
  const keyData = {
    companyName: formData.companyName,
    tagline: formData.tagline,
    description: formData.description,
    style: formData.style,
    primaryColor: formData.primaryColor,
    services: formData.services,
    serviceDescriptions: formData.serviceDescriptions,
    contactEmail: formData.contactEmail,
    contactPhone: formData.contactPhone,
    location: formData.location,
    aboutText: formData.aboutText,
    hasLogo: !!formData.images.logo,
    hasHeroImage: !!formData.images.heroImage,
    hasAboutImage: !!formData.images.aboutImage,
    hasServiceImages: formData.images.serviceImages.some(img => !!img)
  }
  return JSON.stringify(keyData)
}

// Optimized CSS generation
const generateOptimizedCSS = (style, primaryColor) => {
  const baseStyles = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    .section {
      padding: 60px 0;
    }
    
    .btn {
      display: inline-block;
      padding: 12px 24px;
      background: ${primaryColor};
      color: white;
      text-decoration: none;
      border-radius: 5px;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
      font-size: 16px;
    }
    
    .btn:hover {
      opacity: 0.9;
      transform: translateY(-2px);
    }
    
    .grid {
      display: grid;
      gap: 30px;
    }
    
    .grid-3 {
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    }
    
    .card {
      background: white;
      padding: 30px;
      border-radius: 10px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
      transition: transform 0.3s ease;
    }
    
    .card:hover {
      transform: translateY(-5px);
    }
    
    @media (max-width: 768px) {
      .container { padding: 0 15px; }
      .section { padding: 40px 0; }
      .grid { gap: 20px; }
      .card { padding: 20px; }
    }
  `

  const styleSpecificCSS = {
    professional: `
      h1, h2, h3 { color: ${primaryColor}; }
      .hero { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
      .header { background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    `,
    vintage: `
      body { font-family: 'Georgia', serif; }
      h1, h2, h3 { color: #8B4513; font-weight: normal; }
      .hero { background: linear-gradient(45deg, #f4f1de 0%, #e07a5f 100%); }
      .header { background: #f2cc8f; }
      .card { border: 2px solid #d4a574; }
    `,
    cool: `
      body { font-family: 'Arial', sans-serif; }
      h1, h2, h3 { color: ${primaryColor}; text-transform: uppercase; letter-spacing: 2px; }
      .hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
      .header { background: #2c3e50; }
      .card { border-left: 4px solid ${primaryColor}; }
    `,
    retro: `
      body { font-family: 'Courier New', monospace; }
      h1, h2, h3 { color: #ff6b6b; }
      .hero { background: linear-gradient(45deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%); }
      .header { background: #4ecdc4; }
      .card { background: linear-gradient(45deg, #ffeaa7, #fab1a0); }
    `,
    minimalist: `
      h1, h2, h3 { color: #2c3e50; font-weight: 300; }
      .hero { background: #ecf0f1; }
      .header { background: white; border-bottom: 1px solid #bdc3c7; }
      .card { box-shadow: none; border: 1px solid #ecf0f1; }
    `,
    creative: `
      body { font-family: 'Comic Sans MS', cursive; }
      h1, h2, h3 { color: ${primaryColor}; }
      .hero { background: linear-gradient(45deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3); }
      .header { background: linear-gradient(90deg, #667eea, #764ba2); }
      .card { transform: rotate(-1deg); }
      .card:nth-child(even) { transform: rotate(1deg); }
    `
  }

  return baseStyles + (styleSpecificCSS[style] || styleSpecificCSS.professional)
}

// Optimized HTML structure generation
const generateHTMLStructure = (formData) => {
  const { companyName, tagline, description, services, serviceDescriptions, contactEmail, contactPhone, location, aboutText, images } = formData
  
  const validServices = services.filter(service => service.trim() !== '')
  
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="description" content="${description}">
      <title>${companyName} - ${tagline}</title>
      <style>
        ${generateOptimizedCSS(formData.style, formData.primaryColor)}
      </style>
    </head>
    <body>
      <!-- Header -->
      <header class="header">
        <div class="container">
          <nav style="display: flex; justify-content: space-between; align-items: center; padding: 15px 0;">
            <div style="display: flex; align-items: center; gap: 15px;">
              ${images.logo ? `<img src="${images.logo.url}" alt="${companyName} Logo" style="height: 40px; width: auto;">` : ''}
              <h1 style="font-size: 24px; margin: 0;">${companyName}</h1>
            </div>
            <div style="display: flex; gap: 20px;">
              <a href="#services" style="text-decoration: none; color: inherit;">Services</a>
              <a href="#about" style="text-decoration: none; color: inherit;">About</a>
              <a href="#contact" style="text-decoration: none; color: inherit;">Contact</a>
            </div>
          </nav>
        </div>
      </header>

      <!-- Hero Section -->
      <section class="hero section" ${images.heroImage ? `style="background-image: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${images.heroImage.url}'); background-size: cover; background-position: center; color: white;"` : ''}>
        <div class="container" style="text-align: center;">
          <h1 style="font-size: 48px; margin-bottom: 20px;">${tagline}</h1>
          <p style="font-size: 20px; margin-bottom: 30px; max-width: 600px; margin-left: auto; margin-right: auto;">${description}</p>
          <a href="#contact" class="btn" style="font-size: 18px; padding: 15px 30px;">Get Started</a>
        </div>
      </section>

      <!-- Services Section -->
      <section id="services" class="section" style="background: #f8f9fa;">
        <div class="container">
          <h2 style="text-align: center; font-size: 36px; margin-bottom: 50px;">Our Services</h2>
          <div class="grid grid-3">
            ${validServices.map((service, index) => `
              <div class="card">
                ${images.serviceImages[index] ? `<img src="${images.serviceImages[index].url}" alt="${service}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 5px; margin-bottom: 20px;">` : ''}
                <h3 style="font-size: 24px; margin-bottom: 15px;">${service}</h3>
                <p style="color: #666; line-height: 1.6;">${serviceDescriptions[index] || 'Professional service tailored to your needs.'}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- About Section -->
      <section id="about" class="section">
        <div class="container">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 50px; align-items: center;">
            <div>
              <h2 style="font-size: 36px; margin-bottom: 30px;">About ${companyName}</h2>
              <p style="font-size: 18px; color: #666; line-height: 1.8; margin-bottom: 30px;">${aboutText}</p>
              <a href="#contact" class="btn">Learn More</a>
            </div>
            ${images.aboutImage ? `<div><img src="${images.aboutImage.url}" alt="About ${companyName}" style="width: 100%; border-radius: 10px;"></div>` : '<div></div>'}
          </div>
        </div>
      </section>

      <!-- Contact Section -->
      <section id="contact" class="section" style="background: ${formData.primaryColor}; color: white;">
        <div class="container">
          <h2 style="text-align: center; font-size: 36px; margin-bottom: 50px; color: white;">Get In Touch</h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 50px;">
            <div>
              <h3 style="font-size: 24px; margin-bottom: 30px; color: white;">Contact Information</h3>
              <div style="space-y: 20px;">
                ${contactEmail ? `<p style="margin-bottom: 15px;"><strong>Email:</strong> <a href="mailto:${contactEmail}" style="color: white;">${contactEmail}</a></p>` : ''}
                ${contactPhone ? `<p style="margin-bottom: 15px;"><strong>Phone:</strong> <a href="tel:${contactPhone}" style="color: white;">${contactPhone}</a></p>` : ''}
                ${location ? `<p style="margin-bottom: 15px;"><strong>Location:</strong> ${location}</p>` : ''}
              </div>
            </div>
            <div>
              <form style="space-y: 20px;">
                <input type="text" placeholder="Your Name" style="width: 100%; padding: 15px; border: none; border-radius: 5px; margin-bottom: 15px;">
                <input type="email" placeholder="Your Email" style="width: 100%; padding: 15px; border: none; border-radius: 5px; margin-bottom: 15px;">
                <textarea placeholder="Your Message" rows="5" style="width: 100%; padding: 15px; border: none; border-radius: 5px; margin-bottom: 15px; resize: vertical;"></textarea>
                <button type="submit" class="btn" style="background: white; color: ${formData.primaryColor};">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer style="background: #2c3e50; color: white; text-align: center; padding: 30px 0;">
        <div class="container">
          <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
        </div>
      </footer>

      <!-- Smooth Scrolling Script -->
      <script>
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
          anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        });
      </script>
    </body>
    </html>
  `
}

// Main template generation function with caching
export const generateHTMLTemplate = (formData) => {
  const cacheKey = generateCacheKey(formData)
  const cached = getFromCache(cacheKey)
  
  if (cached) {
    return cached
  }
  
  const html = generateHTMLStructure(formData)
  addToCache(cacheKey, html)
  
  return html
}

// Template examples with lazy loading
export const getTemplateExamples = () => {
  return {
    texasLonghorns: {
      companyName: 'Texas Longhorns AI',
      tagline: 'Longhorn Excellence in AI & Accounting',
      description: 'Empowering businesses with cutting-edge AI solutions and expert accounting services. Built by Texas alumni, driven by Longhorn values.',
      primaryColor: '#BF5700',
      industry: 'consulting',
      services: ['Accounting & Financial Services', 'AI Implementation & Strategy', 'Business Intelligence & Analytics'],
      serviceDescriptions: [
        'Comprehensive accounting solutions including bookkeeping, tax preparation, financial reporting, and compliance management tailored for modern businesses.',
        'Strategic AI consulting and implementation services to help businesses leverage artificial intelligence for operational efficiency and competitive advantage.',
        'Advanced analytics and business intelligence solutions that transform raw data into actionable insights for informed decision-making.'
      ],
      contactEmail: 'info@texaslonghornsai.com',
      contactPhone: '(512) 555-HORN',
      location: 'Austin, Texas',
      aboutText: 'Founded by proud University of Texas alumni, we bring the spirit of excellence and innovation that defines the Longhorn community to every client engagement.',
      style: 'professional',
      images: {
        logo: null,
        heroImage: null,
        serviceImages: [],
        aboutImage: null,
        backgroundImage: null
      }
    },
    rehearsalAI: {
      companyName: 'The Rehearsal AI',
      tagline: 'Practice Mental Health Conversations',
      description: 'A safe space to rehearse difficult conversations about mental health. Build confidence before real-world discussions that matter.',
      primaryColor: '#8B5CF6',
      industry: 'healthcare',
      services: ['Conversation Practice', 'Safe Rehearsal Space', 'Mental Health Focus'],
      serviceDescriptions: [
        'Practice difficult mental health conversations in a safe, judgment-free environment with AI-powered guidance and feedback.',
        'A secure digital space where you can rehearse sensitive discussions before having them in real life, building confidence and communication skills.',
        'Specialized focus on mental health topics with evidence-based conversation frameworks and therapeutic communication techniques.'
      ],
      contactEmail: 'hello@therehearsal.ai',
      contactPhone: 'Available 24/7',
      location: 'Online Platform',
      aboutText: 'Mental health conversations are often the hardest ones to have, yet they\'re among the most important. The Rehearsal AI provides a safe space to practice these crucial conversations.',
      style: 'cool',
      images: {
        logo: null,
        heroImage: null,
        serviceImages: [],
        aboutImage: null,
        backgroundImage: null
      }
    },
    mentalWealth101: {
      companyName: 'Mental Wealth 101',
      tagline: 'Building Your Foundation for Mental Health Success',
      description: 'Comprehensive mental health platform offering tools, assessments, and resources to help you build and maintain your mental wellness foundation.',
      primaryColor: '#3498db',
      industry: 'healthcare',
      services: ['Mental Health Assessment', 'Mood Tracking Tools', 'Wellness Resources'],
      serviceDescriptions: [
        'Comprehensive mental health assessments to help you understand your current state and identify areas for improvement with professional guidance.',
        'Interactive mood tracking tools that help you monitor your emotional patterns, identify triggers, and track progress over time.',
        'Curated collection of evidence-based wellness resources, including articles, exercises, and professional support options for mental health.'
      ],
      contactEmail: 'support@mentalwealth101.com',
      contactPhone: '1-800-WELLNESS',
      location: 'Online Platform',
      aboutText: 'Mental Wealth 101 is dedicated to making mental health resources accessible and actionable. We believe that mental wellness is a journey, not a destination, and we\'re here to support you every step of the way.',
      style: 'professional',
      images: {
        logo: null,
        heroImage: null,
        serviceImages: [],
        aboutImage: null,
        backgroundImage: null
      }
    }
  }
}

// Clear cache function for memory management
export const clearTemplateCache = () => {
  templateCache.clear()
}

// Get cache stats for debugging
export const getCacheStats = () => {
  return {
    size: templateCache.size,
    keys: Array.from(templateCache.keys())
  }
}

