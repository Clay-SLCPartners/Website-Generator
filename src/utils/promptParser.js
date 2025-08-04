// AI Prompt Parser for Website Generation
// This utility extracts structured data from natural language prompts

export const parsePromptToFormData = async (prompt) => {
  try {
    // Use OpenAI API to parse the prompt into structured data
    const response = await fetch('/api/parse-prompt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    })

    if (!response.ok) {
      // Fallback to local parsing if API is not available
      return parsePromptLocally(prompt)
    }

    const result = await response.json()
    return result.formData
  } catch (error) {
    console.warn('API parsing failed, using local parser:', error)
    return parsePromptLocally(prompt)
  }
}

// Local prompt parsing using regex and keyword extraction
export const parsePromptLocally = (prompt) => {
  const text = prompt.toLowerCase()
  
  // Extract company name (usually mentioned early or after "for")
  const companyNamePatterns = [
    /(?:website for|create.*for|build.*for)\s+([^,\.]+?)(?:,|\.|is|located|specializing)/i,
    /^([^,\.]+?)(?:,|\.|is|located|specializing)/i,
    /company called\s+([^,\.]+)/i,
    /business named\s+([^,\.]+)/i
  ]
  
  let companyName = ''
  for (const pattern of companyNamePatterns) {
    const match = prompt.match(pattern)
    if (match && match[1]) {
      companyName = match[1].trim()
      break
    }
  }

  // Extract tagline
  const taglinePatterns = [
    /tagline[:\s]+['""]([^'""]+)['""]?/i,
    /slogan[:\s]+['""]([^'""]+)['""]?/i,
    /motto[:\s]+['""]([^'""]+)['""]?/i
  ]
  
  let tagline = ''
  for (const pattern of taglinePatterns) {
    const match = prompt.match(pattern)
    if (match && match[1]) {
      tagline = match[1].trim()
      break
    }
  }

  // Extract description (usually the first sentence or after company name)
  let description = ''
  const descriptionPatterns = [
    /(?:is|are)\s+a\s+([^\.]+)/i,
    /(?:specializing in|focuses on|offers)\s+([^\.]+)/i
  ]
  
  for (const pattern of descriptionPatterns) {
    const match = prompt.match(pattern)
    if (match && match[1]) {
      description = match[1].trim()
      break
    }
  }

  // Extract services
  const services = []
  const servicePatterns = [
    /(?:services?|offer|provide)[:\s]*([^\.]+?)(?:\.|contact|located|email)/i,
    /(?:three|3)\s+(?:main\s+)?services?[:\s]*([^\.]+)/i,
    /we\s+(?:offer|provide)[:\s]*([^\.]+)/i
  ]
  
  for (const pattern of servicePatterns) {
    const match = prompt.match(pattern)
    if (match && match[1]) {
      const serviceText = match[1]
      // Split by common delimiters and extract service names
      const serviceList = serviceText.split(/[,;]|and(?!\s+\w+ing)|\d+\./)
        .map(s => s.trim())
        .filter(s => s.length > 0)
        .slice(0, 5) // Limit to 5 services
      
      services.push(...serviceList)
      break
    }
  }

  // Ensure we have at least 3 service slots
  while (services.length < 3) {
    services.push('')
  }

  // Extract contact information
  const emailMatch = prompt.match(/(?:email|contact)[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i)
  const contactEmail = emailMatch ? emailMatch[1] : ''

  const phoneMatch = prompt.match(/(?:phone|call)[:\s]*(\([0-9]{3}\)\s*[0-9]{3}-[0-9]{4}|[0-9]{3}-[0-9]{3}-[0-9]{4}|\([0-9]{3}\)\s*[0-9]{7})/i)
  const contactPhone = phoneMatch ? phoneMatch[1] : ''

  // Extract location
  const locationPatterns = [
    /(?:located|based)\s+(?:in|at)\s+([^,\.]+)/i,
    /(?:in|at)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,?\s*(?:Texas|TX|California|CA|New York|NY|Florida|FL))/i
  ]
  
  let location = ''
  for (const pattern of locationPatterns) {
    const match = prompt.match(pattern)
    if (match && match[1]) {
      location = match[1].trim()
      break
    }
  }

  // Extract industry
  const industryKeywords = {
    'Technology': ['tech', 'software', 'app', 'development', 'saas', 'cloud', 'digital'],
    'Healthcare': ['health', 'medical', 'wellness', 'therapy', 'clinic', 'hospital'],
    'Legal': ['law', 'legal', 'attorney', 'lawyer', 'firm'],
    'Restaurant': ['restaurant', 'food', 'kitchen', 'dining', 'cafe', 'bar'],
    'Consulting': ['consulting', 'consultant', 'advisory', 'services'],
    'Real Estate': ['real estate', 'property', 'homes', 'realty'],
    'Education': ['education', 'school', 'learning', 'training', 'academy'],
    'Finance': ['finance', 'financial', 'accounting', 'investment', 'banking'],
    'Retail': ['retail', 'store', 'shop', 'boutique', 'marketplace'],
    'Creative': ['creative', 'design', 'marketing', 'agency', 'studio']
  }

  let industry = 'Other'
  for (const [industryName, keywords] of Object.entries(industryKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      industry = industryName
      break
    }
  }

  // Extract style preferences
  const styleKeywords = {
    'Professional': ['professional', 'corporate', 'business', 'formal'],
    'Modern': ['modern', 'contemporary', 'sleek', 'minimalist'],
    'Creative': ['creative', 'artistic', 'bold', 'vibrant'],
    'Elegant': ['elegant', 'sophisticated', 'luxury', 'premium'],
    'Friendly': ['friendly', 'warm', 'welcoming', 'approachable'],
    'Tech': ['tech', 'futuristic', 'innovative', 'cutting-edge']
  }

  let style = 'Professional'
  for (const [styleName, keywords] of Object.entries(styleKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      style = styleName
      break
    }
  }

  // Extract color preferences
  const colorMatch = prompt.match(/(?:colors?|color scheme)[:\s]*([^\.]+)/i)
  let primaryColor = '#BF5700' // Default Texas orange
  
  if (colorMatch) {
    const colorText = colorMatch[1].toLowerCase()
    const colorMap = {
      'blue': '#2563eb',
      'red': '#dc2626',
      'green': '#16a34a',
      'purple': '#9333ea',
      'orange': '#ea580c',
      'yellow': '#ca8a04',
      'pink': '#db2777',
      'gray': '#6b7280',
      'black': '#1f2937',
      'teal': '#0d9488'
    }
    
    for (const [colorName, colorValue] of Object.entries(colorMap)) {
      if (colorText.includes(colorName)) {
        primaryColor = colorValue
        break
      }
    }
  }

  // Generate about text
  const aboutText = description || `Founded with a commitment to excellence, ${companyName} brings expertise and innovation to every client engagement. Our team is dedicated to delivering exceptional results and building lasting relationships with our clients.`

  return {
    companyName: companyName || 'Your Company Name',
    tagline: tagline || 'Your Company Tagline',
    description: description || 'Empowering businesses with exceptional services and solutions.',
    industry,
    services: services.slice(0, 5), // Ensure max 5 services
    contactEmail,
    contactPhone,
    location,
    aboutText,
    style,
    primaryColor,
    images: {
      logo: null,
      hero: null,
      about: null,
      background: null,
      services: services.map(() => null)
    }
  }
}

// Enhanced parsing with AI assistance (when available)
export const enhanceWithAI = async (parsedData, originalPrompt) => {
  try {
    const response = await fetch('/api/enhance-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        parsedData, 
        originalPrompt 
      }),
    })

    if (response.ok) {
      const enhanced = await response.json()
      return enhanced.formData
    }
  } catch (error) {
    console.warn('AI enhancement failed:', error)
  }
  
  return parsedData
}

// Validate and clean parsed data
export const validateFormData = (formData) => {
  return {
    companyName: formData.companyName || 'Your Company Name',
    tagline: formData.tagline || 'Your Company Tagline',
    description: formData.description || 'Empowering businesses with exceptional services.',
    industry: formData.industry || 'Other',
    services: Array.isArray(formData.services) 
      ? formData.services.slice(0, 5).concat(Array(5).fill('')).slice(0, 5)
      : Array(5).fill(''),
    contactEmail: formData.contactEmail || '',
    contactPhone: formData.contactPhone || '',
    location: formData.location || '',
    aboutText: formData.aboutText || formData.description || 'About our company...',
    style: formData.style || 'Professional',
    primaryColor: formData.primaryColor || '#BF5700',
    images: formData.images || {
      logo: null,
      hero: null,
      about: null,
      background: null,
      services: Array(5).fill(null)
    }
  }
}

