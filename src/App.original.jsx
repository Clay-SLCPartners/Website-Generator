import React, { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Download, Eye, Code, Palette, Globe, Zap, Plus, Trash2, Upload, FileText } from 'lucide-react'
import './App.css'

function App() {
  const [formData, setFormData] = useState({
    companyName: '',
    tagline: '',
    description: '',
    primaryColor: '#BF5700',
    industry: '',
    services: ['', '', ''],
    serviceDescriptions: ['', '', ''],
    contactEmail: '',
    contactPhone: '',
    location: '',
    aboutText: '',
    style: 'professional',
    images: {
      logo: null,
      heroImage: null,
      serviceImages: [],
      aboutImage: null,
      backgroundImage: null
    }
  })

  const [generatedHTML, setGeneratedHTML] = useState('')
  const [previewMode, setPreviewMode] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editableContent, setEditableContent] = useState({})
  const [selectedElement, setSelectedElement] = useState(null)
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('')
  const [editingHistory, setEditingHistory] = useState([])
  const [directEditMode, setDirectEditMode] = useState(false)
  const [uploadedHTML, setUploadedHTML] = useState('')
  const [seoScore, setSeoScore] = useState(null)
  const [feedbackRating, setFeedbackRating] = useState(50)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [feedbackHistory, setFeedbackHistory] = useState([])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // HTML Upload and Parsing Functions
  const handleHTMLUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type === 'text/html') {
      const reader = new FileReader()
      reader.onload = (e) => {
        const htmlContent = e.target.result
        setUploadedHTML(htmlContent)
        parseHTMLContent(htmlContent)
      }
      reader.readAsText(file)
    } else {
      alert('Please upload a valid HTML file')
    }
  }

  const handleHTMLPaste = (htmlContent) => {
    setUploadedHTML(htmlContent)
    parseHTMLContent(htmlContent)
  }

  const parseHTMLContent = (htmlContent) => {
    // Create a temporary DOM element to parse the HTML
    const parser = new DOMParser()
    const doc = parser.parseFromString(htmlContent, 'text/html')
    
    // Extract company name from title or h1
    const title = doc.querySelector('title')?.textContent || 
                  doc.querySelector('h1')?.textContent || 
                  doc.querySelector('.company-name')?.textContent || ''
    
    // Extract tagline from subtitle or description
    const tagline = doc.querySelector('.tagline')?.textContent || 
                    doc.querySelector('.subtitle')?.textContent ||
                    doc.querySelector('h2')?.textContent || ''
    
    // Extract description from meta description or first paragraph
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || ''
    const firstPara = doc.querySelector('p')?.textContent || ''
    const description = metaDesc || firstPara
    
    // Extract services from service sections
    const serviceElements = doc.querySelectorAll('.service, .services li, .service-item')
    const services = Array.from(serviceElements).slice(0, 5).map(el => 
      el.textContent.trim().split('\n')[0].trim()
    )
    
    // Pad services array to at least 3 items
    while (services.length < 3) {
      services.push('')
    }
    
    // Extract contact information
    const emailElement = doc.querySelector('a[href^="mailto:"]')
    const email = emailElement ? emailElement.getAttribute('href').replace('mailto:', '') : ''
    
    const phoneElement = doc.querySelector('a[href^="tel:"]')
    const phone = phoneElement ? phoneElement.getAttribute('href').replace('tel:', '') : ''
    
    // Extract about text
    const aboutElement = doc.querySelector('.about, .about-text, .description')
    const aboutText = aboutElement ? aboutElement.textContent.trim() : ''
    
    // Update form data with parsed content
    setFormData(prev => ({
      ...prev,
      companyName: title,
      tagline: tagline,
      description: description,
      services: services,
      contactEmail: email,
      contactPhone: phone,
      aboutText: aboutText
    }))
    
    // Set the uploaded HTML as the generated HTML for immediate preview
    setGeneratedHTML(htmlContent)
  }

  const handleServiceChange = (index, value) => {
    const newServices = [...formData.services]
    newServices[index] = value
    setFormData(prev => ({
      ...prev,
      services: newServices
    }))
  }

  const handleServiceDescriptionChange = (index, value) => {
    const newDescriptions = [...formData.serviceDescriptions]
    newDescriptions[index] = value
    setFormData(prev => ({
      ...prev,
      serviceDescriptions: newDescriptions
    }))
  }

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      services: [...prev.services, ''],
      serviceDescriptions: [...prev.serviceDescriptions, '']
    }))
  }

  const removeService = (index) => {
    if (formData.services.length > 1) {
      const newServices = formData.services.filter((_, i) => i !== index)
      const newDescriptions = formData.serviceDescriptions.filter((_, i) => i !== index)
      const newServiceImages = formData.images.serviceImages.filter((_, i) => i !== index)
      setFormData(prev => ({
        ...prev,
        services: newServices,
        serviceDescriptions: newDescriptions,
        images: {
          ...prev.images,
          serviceImages: newServiceImages
        }
      }))
    }
  }

  const handleImageUpload = (imageType, file, index = null) => {
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageData = {
        file: file,
        url: e.target.result,
        name: file.name
      }
      
      setFormData(prev => {
        const newImages = { ...prev.images }
        
        if (imageType === 'serviceImages') {
          const newServiceImages = [...newImages.serviceImages]
          newServiceImages[index] = imageData
          newImages.serviceImages = newServiceImages
        } else {
          newImages[imageType] = imageData
        }
        
        return {
          ...prev,
          images: newImages
        }
      })
    }
    reader.readAsDataURL(file)
  }

  const removeImage = (imageType, index = null) => {
    setFormData(prev => {
      const newImages = { ...prev.images }
      
      if (imageType === 'serviceImages') {
        const newServiceImages = [...newImages.serviceImages]
        newServiceImages[index] = null
        newImages.serviceImages = newServiceImages
      } else {
        newImages[imageType] = null
      }
      
      return {
        ...prev,
        images: newImages
      }
    })
  }
  const generateWebsite = () => {
    console.log('generateWebsite function called')
    console.log('formData:', formData)
    
    try {
      const html = generateHTMLTemplate(formData)
      console.log('HTML generated, length:', html.length)
      console.log('HTML preview:', html.substring(0, 200) + '...')
      
      setGeneratedHTML(html)
      console.log('setGeneratedHTML called')
      
      setPreviewMode(true)
      setEditMode(false)
      setEditableContent({})
      
      // Analyze SEO when generating website
      const seoAnalysis = analyzeSEO(html, formData)
      setSeoScore(seoAnalysis)
      
      console.log('Website generated successfully!')
    } catch (error) {
      console.error('Error in generateWebsite:', error)
    }
  }

  const resetFeedback = () => {
    setFeedbackSubmitted(false)
    setFeedbackRating(50)
    setFeedbackComment('')
  }

  const submitFeedback = () => {
    const feedback = {
      id: Date.now(),
      rating: feedbackRating,
      comment: feedbackComment,
      timestamp: new Date().toLocaleString(),
      websiteData: {
        companyName: formData.companyName,
        style: formData.style,
        services: formData.services.filter(s => s.trim() !== '')
      }
    }
    
    setFeedbackHistory(prev => [feedback, ...prev])
    setFeedbackSubmitted(true)
    
    // In a real application, this would send to a backend
    console.log('Feedback submitted:', feedback)
  }

  const toggleEditMode = () => {
    setEditMode(!editMode)
    if (!editMode) {
      // Initialize editable content from current HTML
      initializeEditableContent()
    }
  }

  const initializeEditableContent = () => {
    setEditableContent({
      companyName: formData.companyName,
      tagline: formData.tagline,
      description: formData.description,
      services: [...formData.services],
      aboutText: formData.aboutText,
      contactEmail: formData.contactEmail,
      contactPhone: formData.contactPhone,
      location: formData.location
    })
  }

  const updateEditableContent = (key, value, index = null) => {
    setEditableContent(prev => {
      const updated = { ...prev }
      if (index !== null && Array.isArray(updated[key])) {
        updated[key] = [...updated[key]]
        updated[key][index] = value
      } else {
        updated[key] = value
      }
      return updated
    })
  }

  const applyEdits = () => {
    // Update form data with edited content
    setFormData(prev => ({
      ...prev,
      companyName: editableContent.companyName || prev.companyName,
      tagline: editableContent.tagline || prev.tagline,
      description: editableContent.description || prev.description,
      services: editableContent.services || prev.services,
      aboutText: editableContent.aboutText || prev.aboutText,
      contactEmail: editableContent.contactEmail || prev.contactEmail,
      contactPhone: editableContent.contactPhone || prev.contactPhone,
      location: editableContent.location || prev.location
    }))
    
    // Regenerate HTML with updated content
    const updatedData = {
      ...formData,
      companyName: editableContent.companyName || formData.companyName,
      tagline: editableContent.tagline || formData.tagline,
      description: editableContent.description || formData.description,
      services: editableContent.services || formData.services,
      aboutText: editableContent.aboutText || formData.aboutText,
      contactEmail: editableContent.contactEmail || formData.contactEmail,
      contactPhone: editableContent.contactPhone || formData.contactPhone,
      location: editableContent.location || formData.location
    }
    
    const html = generateHTMLTemplate(updatedData)
    setGeneratedHTML(html)
    setEditMode(false)
  }

  const processNaturalLanguageEdit = () => {
    if (!naturalLanguageInput.trim()) return

    // Add to editing history
    setEditingHistory(prev => [...prev, naturalLanguageInput])
    
    // Simple natural language processing
    const input = naturalLanguageInput.toLowerCase()
    const updatedContent = { ...editableContent }
    
    // Process common natural language commands
    if (input.includes('change company name to') || input.includes('company name should be')) {
      const match = input.match(/(?:change company name to|company name should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.companyName = match[1].trim()
    }
    
    if (input.includes('change tagline to') || input.includes('tagline should be')) {
      const match = input.match(/(?:change tagline to|tagline should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.tagline = match[1].trim()
    }
    
    if (input.includes('change description to') || input.includes('description should be')) {
      const match = input.match(/(?:change description to|description should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.description = match[1].trim()
    }
    
    if (input.includes('change about text to') || input.includes('about should say')) {
      const match = input.match(/(?:change about text to|about should say)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.aboutText = match[1].trim()
    }
    
    if (input.includes('change email to') || input.includes('email should be')) {
      const match = input.match(/(?:change email to|email should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.contactEmail = match[1].trim()
    }
    
    if (input.includes('change phone to') || input.includes('phone should be')) {
      const match = input.match(/(?:change phone to|phone should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.contactPhone = match[1].trim()
    }
    
    if (input.includes('change location to') || input.includes('location should be')) {
      const match = input.match(/(?:change location to|location should be)\s+(.+?)(?:\.|$)/)
      if (match) updatedContent.location = match[1].trim()
    }
    
    // Handle service changes
    if (input.includes('first service') || input.includes('service 1')) {
      const match = input.match(/(?:first service|service 1).*?(?:to|should be)\s+(.+?)(?:\.|$)/)
      if (match) {
        updatedContent.services = [...(updatedContent.services || formData.services)]
        updatedContent.services[0] = match[1].trim()
      }
    }
    
    if (input.includes('second service') || input.includes('service 2')) {
      const match = input.match(/(?:second service|service 2).*?(?:to|should be)\s+(.+?)(?:\.|$)/)
      if (match) {
        updatedContent.services = [...(updatedContent.services || formData.services)]
        updatedContent.services[1] = match[1].trim()
      }
    }
    
    if (input.includes('third service') || input.includes('service 3')) {
      const match = input.match(/(?:third service|service 3).*?(?:to|should be)\s+(.+?)(?:\.|$)/)
      if (match) {
        updatedContent.services = [...(updatedContent.services || formData.services)]
        updatedContent.services[2] = match[1].trim()
      }
    }
    
    setEditableContent(updatedContent)
    setNaturalLanguageInput('')
  }

  const generateEditableHTML = (data) => {
    // Generate HTML with clickable editing capabilities
    const baseHTML = generateHTMLTemplate(data)
    
    // Add editing functionality to the HTML
    const editableHTML = baseHTML.replace(
      /<h1>(.*?)<\/h1>/g,
      `<h1 onclick="editElement('tagline', '$1')" style="cursor: pointer; border: 2px dashed transparent;" onmouseover="this.style.border='2px dashed #007bff'" onmouseout="this.style.border='2px dashed transparent'">$1</h1>`
    ).replace(
      /<h2>(.*?)<\/h2>/g,
      `<h2 onclick="editElement('heading', '$1')" style="cursor: pointer; border: 2px dashed transparent;" onmouseover="this.style.border='2px dashed #007bff'" onmouseout="this.style.border='2px dashed transparent'">$1</h2>`
    ).replace(
      /<p>(.*?)<\/p>/g,
      `<p onclick="editElement('text', '$1')" style="cursor: pointer; border: 2px dashed transparent;" onmouseover="this.style.border='2px dashed #007bff'" onmouseout="this.style.border='2px dashed transparent'">$1</p>`
    )
    
    // Add JavaScript for direct editing
    const editingScript = `
      <script>
        function editElement(type, currentText) {
          const newText = prompt('Edit ' + type + ':', currentText);
          if (newText && newText !== currentText) {
            // Send message to parent window
            window.parent.postMessage({
              type: 'directEdit',
              elementType: type,
              oldValue: currentText,
              newValue: newText
            }, '*');
          }
        }
      </script>
    `
    
    return editableHTML + editingScript
  }

  const handleDirectEdit = (event) => {
    if (event.data && event.data.type === 'directEdit') {
      const { elementType, oldValue, newValue } = event.data
      
      // Update the appropriate field based on element type
      const updatedContent = { ...editableContent }
      
      if (elementType === 'tagline') {
        updatedContent.tagline = newValue
      } else if (elementType === 'text') {
        // Try to match the text to appropriate field
        if (oldValue.includes(formData.description)) {
          updatedContent.description = newValue
        } else if (oldValue.includes(formData.aboutText)) {
          updatedContent.aboutText = newValue
        }
      }
      
      setEditableContent(updatedContent)
      
      // Regenerate HTML with updated content
      const updatedData = { ...formData, ...updatedContent }
      const html = directEditMode ? generateEditableHTML(updatedData) : generateHTMLTemplate(updatedData)
      setGeneratedHTML(html)
    }
  }

  // Add event listener for direct editing
  React.useEffect(() => {
    window.addEventListener('message', handleDirectEdit)
    return () => window.removeEventListener('message', handleDirectEdit)
  }, [editableContent, formData, directEditMode])

  const downloadHTML = () => {
    const blob = new Blob([generatedHTML], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${formData.companyName.toLowerCase().replace(/\s+/g, '-')}-website.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const downloadWebsitePackage = async () => {
    // Create a ZIP file with HTML and assets
    const JSZip = (await import('jszip')).default
    const zip = new JSZip()
    
    // Add HTML file
    zip.file('index.html', generatedHTML)
    
    // Add CSS file (extracted from HTML)
    const cssContent = extractCSSFromHTML(generatedHTML)
    if (cssContent) {
      zip.file('styles.css', cssContent)
    }
    
    // Add images folder and uploaded images
    const imagesFolder = zip.folder('images')
    
    // Add uploaded images to the package
    const imagePromises = []
    
    if (formData.images.logo) {
      imagePromises.push(addImageToZip(imagesFolder, 'logo', formData.images.logo))
    }
    if (formData.images.heroImage) {
      imagePromises.push(addImageToZip(imagesFolder, 'hero', formData.images.heroImage))
    }
    if (formData.images.aboutImage) {
      imagePromises.push(addImageToZip(imagesFolder, 'about', formData.images.aboutImage))
    }
    
    formData.images.serviceImages.forEach((img, index) => {
      if (img) {
        imagePromises.push(addImageToZip(imagesFolder, `service-${index + 1}`, img))
      }
    })
    
    // Wait for all images to be processed
    await Promise.all(imagePromises)
    
    // Add README file
    const readmeContent = `# ${formData.companyName} Website

This package contains your generated website files:

- index.html - Main website file
- styles.css - Stylesheet (if extracted)
- images/ - Folder containing uploaded images

## Deployment Instructions

1. Upload all files to your web hosting service
2. Ensure the folder structure is maintained
3. Point your domain to the index.html file

## Customization

You can further customize the website by:
- Editing the HTML content in index.html
- Modifying styles in styles.css
- Replacing images in the images/ folder

Generated by Texas Longhorns AI Website Generator
Hook 'em Horns! 🤘
`
    
    zip.file('README.md', readmeContent)
    
    // Generate and download ZIP
    const content = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(content)
    const a = document.createElement('a')
    a.href = url
    a.download = `${formData.companyName.toLowerCase().replace(/\s+/g, '-')}-website-package.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const extractCSSFromHTML = (html) => {
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/)
    return styleMatch ? styleMatch[1] : null
  }

  const addImageToZip = async (folder, name, imageData) => {
    if (imageData && imageData.file) {
      const extension = imageData.file.name.split('.').pop()
      const fileName = `${name}.${extension}`
      
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const arrayBuffer = e.target.result
          folder.file(fileName, arrayBuffer)
          resolve()
        }
        reader.readAsArrayBuffer(imageData.file)
      })
    }
  }

  const exampleTemplates = {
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

  const [selectedTemplate, setSelectedTemplate] = useState('texasLonghorns')

  const loadExample = () => {
    setFormData(exampleTemplates[selectedTemplate])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100">
      <div className="container mx-auto px-4 lg:px-6 py-6 lg:py-8 max-w-7xl">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
            <div className="text-5xl lg:text-6xl">🤘</div>
            <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-orange-900 text-center sm:text-left">
              Texas Longhorns AI Website Generator
            </h1>
          </div>
          <p className="text-lg lg:text-xl text-orange-700 max-w-3xl mx-auto px-4 sm:px-0 leading-relaxed">
            Hook 'em Horns! Create stunning, professional websites in minutes with the power of AI. 
            Built by Texas alumni for businesses that want to stand out.
          </p>
        </div>

        {/* Main Tabs Container */}
        <Tabs defaultValue="form" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white/80 backdrop-blur-sm border border-orange-200 rounded-lg p-1 mb-6 shadow-sm">
            <TabsTrigger 
              value="form" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <Palette className="h-4 w-4" />
              <span className="hidden sm:inline">Design</span>
            </TabsTrigger>
            <TabsTrigger 
              value="preview" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Preview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="seo" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">SEO Score</span>
              <span className="sm:hidden">SEO</span>
            </TabsTrigger>
            <TabsTrigger 
              value="code" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <Code className="h-4 w-4" />
              <span>Code</span>
            </TabsTrigger>
            <TabsTrigger 
              value="learn" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Web Design 101</span>
              <span className="sm:hidden">Learn</span>
            </TabsTrigger>
            <TabsTrigger 
              value="deploy" 
              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-orange-700 bg-transparent data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md transition-all duration-200"
            >
              <Globe className="h-4 w-4" />
              <span>Deploy</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="form" className="space-y-6">
            {/* HTML Upload Section */}
            <Card className="border-2 border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <Upload className="h-5 w-5" />
                  Import Existing HTML
                </CardTitle>
                <CardDescription className="text-orange-700">
                  Upload an HTML file or paste HTML code to use as your starting template
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="htmlFile" className="text-orange-800">Upload HTML File</Label>
                    <div className="mt-2">
                      <input
                        id="htmlFile"
                        type="file"
                        accept=".html,.htm"
                        onChange={handleHTMLUpload}
                        className="block w-full text-sm text-orange-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="htmlPaste" className="text-orange-800">Or Paste HTML Code</Label>
                    <div className="mt-2">
                      <Textarea
                        id="htmlPaste"
                        placeholder="Paste your HTML code here..."
                        className="border-orange-200 focus:border-orange-400 h-24 resize-none overflow-y-auto text-sm"
                        onChange={(e) => {
                          if (e.target.value.trim()) {
                            handleHTMLPaste(e.target.value)
                          }
                        }}
                      />
                      <p className="text-xs text-orange-600 mt-1">Scrollable area - paste your HTML code and it will be parsed automatically</p>
                    </div>
                  </div>
                </div>
                {uploadedHTML && (
                  <div className="bg-green-100 border border-green-300 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-green-800">
                      <FileText className="h-4 w-4" />
                      <span className="font-medium">HTML Successfully Imported!</span>
                    </div>
                    <p className="text-green-700 text-sm mt-1">
                      Your HTML has been parsed and the form fields below have been populated automatically. 
                      You can now edit the content and regenerate your website.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Company Information */}
              <Card className="p-4 sm:p-6">
                <CardHeader className="px-0 pt-0 pb-4">
                  <CardTitle className="text-lg sm:text-xl text-orange-800">Company Information</CardTitle>
                  <CardDescription className="text-sm sm:text-base">Basic details about your business</CardDescription>
                </CardHeader>
                <CardContent className="px-0 space-y-3 sm:space-y-4">
                  <div>
                    <Label htmlFor="companyName" className="text-sm sm:text-base">Company Name</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="Your Company Name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tagline">Tagline</Label>
                    <Input
                      id="tagline"
                      value={formData.tagline}
                      onChange={(e) => handleInputChange('tagline', e.target.value)}
                      placeholder="Your company tagline"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Brief description of your business"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="industry">Industry</Label>
                    <Select onValueChange={(value) => handleInputChange('industry', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consulting">Consulting</SelectItem>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Company Logo</Label>
                    <div className="mt-2">
                      {formData.images.logo ? (
                        <div className="flex items-center gap-4">
                          <img 
                            src={formData.images.logo.url} 
                            alt="Logo preview" 
                            className="w-16 h-16 object-contain border rounded"
                          />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600">{formData.images.logo.name}</p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeImage('logo')}
                              className="mt-1"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload('logo', e.target.files[0])}
                            className="hidden"
                            id="logo-upload"
                          />
                          <label htmlFor="logo-upload" className="cursor-pointer flex flex-col items-center">
                            <Plus className="h-8 w-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-600">Upload company logo</span>
                            <span className="text-xs text-gray-400">PNG, JPG up to 5MB</span>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Services</CardTitle>
                  <CardDescription>What services do you offer?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {formData.services.map((service, index) => (
                    <div key={index} className="space-y-3 p-4 border rounded-lg">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Label htmlFor={`service-${index}`}>Service {index + 1}</Label>
                          <Input
                            id={`service-${index}`}
                            value={service}
                            onChange={(e) => handleServiceChange(index, e.target.value)}
                            placeholder={`Service ${index + 1}`}
                          />
                        </div>
                        {formData.services.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => removeService(index)}
                            className="mt-6"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div>
                        <Label htmlFor={`service-desc-${index}`}>Service Description</Label>
                        <Textarea
                          id={`service-desc-${index}`}
                          value={formData.serviceDescriptions[index] || ''}
                          onChange={(e) => handleServiceDescriptionChange(index, e.target.value)}
                          placeholder={`Describe your ${service || 'service'} in detail...`}
                          className="mt-1 h-20 resize-none"
                        />
                      </div>
                      <div>
                        <Label>Service Image</Label>
                        <div className="mt-2">
                          {formData.images.serviceImages[index] ? (
                            <div className="flex items-center gap-4">
                              <img 
                                src={formData.images.serviceImages[index].url} 
                                alt="Service preview" 
                                className="w-16 h-16 object-cover border rounded"
                              />
                              <div className="flex-1">
                                <p className="text-sm text-gray-600">{formData.images.serviceImages[index].name}</p>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeImage('serviceImages', index)}
                                  className="mt-1"
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Remove
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-3">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload('serviceImages', e.target.files[0], index)}
                                className="hidden"
                                id={`service-image-${index}`}
                              />
                              <label htmlFor={`service-image-${index}`} className="cursor-pointer flex flex-col items-center">
                                <Plus className="h-6 w-6 text-gray-400 mb-1" />
                                <span className="text-xs text-gray-600">Upload service image</span>
                              </label>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={addService}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 text-sm sm:text-base"
                  >
                    <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                    Add Service
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>How can customers reach you?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                      placeholder="contact@yourcompany.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPhone">Phone</Label>
                    <Input
                      id="contactPhone"
                      value={formData.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="City, State"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Customization</CardTitle>
                  <CardDescription>Personalize your website</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="style">Website Style</Label>
                    <Select onValueChange={(value) => handleInputChange('style', value)} value={formData.style}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="vintage">Vintage</SelectItem>
                        <SelectItem value="edgy">Cool/Edgy</SelectItem>
                        <SelectItem value="retro">Retro</SelectItem>
                        <SelectItem value="minimalist">Minimalist</SelectItem>
                        <SelectItem value="creative">Creative</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="primaryColor">Primary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="primaryColor"
                        type="color"
                        value={formData.primaryColor}
                        onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                        className="w-16 h-10"
                      />
                      <Input
                        value={formData.primaryColor}
                        onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                        placeholder="#BF5700"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="aboutText">About Text</Label>
                    <Textarea
                      id="aboutText"
                      value={formData.aboutText}
                      onChange={(e) => handleInputChange('aboutText', e.target.value)}
                      placeholder="Tell your story..."
                      rows={4}
                    />
                  </div>
                  <div>
                    <Label>Hero Background Image</Label>
                    <div className="mt-2">
                      {formData.images.heroImage ? (
                        <div className="flex items-center gap-4">
                          <img 
                            src={formData.images.heroImage.url} 
                            alt="Hero preview" 
                            className="w-20 h-12 object-cover border rounded"
                          />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600">{formData.images.heroImage.name}</p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeImage('heroImage')}
                              className="mt-1"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload('heroImage', e.target.files[0])}
                            className="hidden"
                            id="hero-upload"
                          />
                          <label htmlFor="hero-upload" className="cursor-pointer flex flex-col items-center">
                            <Plus className="h-8 w-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-600">Upload hero background</span>
                            <span className="text-xs text-gray-400">Wide landscape image recommended</span>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>About Section Image</Label>
                    <div className="mt-2">
                      {formData.images.aboutImage ? (
                        <div className="flex items-center gap-4">
                          <img 
                            src={formData.images.aboutImage.url} 
                            alt="About preview" 
                            className="w-16 h-16 object-cover border rounded"
                          />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600">{formData.images.aboutImage.name}</p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeImage('aboutImage')}
                              className="mt-1"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload('aboutImage', e.target.files[0])}
                            className="hidden"
                            id="about-upload"
                          />
                          <label htmlFor="about-upload" className="cursor-pointer flex flex-col items-center">
                            <Plus className="h-8 w-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-600">Upload about image</span>
                            <span className="text-xs text-gray-400">Team photo or office image</span>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6 sm:mt-8">
              <div className="flex-1">
                <Label htmlFor="templateSelect" className="text-sm sm:text-base mb-2 block">Example Template:</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="texasLonghorns">Texas Longhorns AI</SelectItem>
                    <SelectItem value="rehearsalAI">The Rehearsal AI</SelectItem>
                    <SelectItem value="mentalWealth">Mental Wealth 101</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-end">
                <Button 
                  onClick={loadExample} 
                  variant="outline" 
                  className="flex items-center justify-center gap-2 border-orange-300 text-orange-700 hover:bg-orange-50 w-full sm:w-auto px-4 py-2 text-sm sm:text-base"
                >
                  <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
                  Load Example
                </Button>
                <Button 
                  onClick={generateWebsite} 
                  className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white w-full sm:w-auto px-4 py-2 text-sm sm:text-base"
                >
                  <Globe className="h-3 w-3 sm:h-4 sm:w-4" />
                  Generate Website
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preview">
            <Card>
              <CardHeader>
                <CardTitle>Website Preview</CardTitle>
                <CardDescription>
                  {generatedHTML ? 'Your generated website preview' : 'Generate a website to see the preview'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generatedHTML ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Button 
                        onClick={toggleEditMode} 
                        variant={editMode ? "default" : "outline"}
                        className="flex items-center gap-2"
                      >
                        <Palette className="h-4 w-4" />
                        {editMode ? 'Exit Edit Mode' : 'Edit Mode'}
                      </Button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-4">
                      {editMode && (
                        <Button onClick={applyChanges} variant="outline" className="flex items-center justify-center gap-2 w-full sm:w-auto text-sm sm:text-base">
                          <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
                          Apply Changes
                        </Button>
                      )}
                      <Button onClick={downloadHTML} className="flex items-center justify-center gap-2 w-full sm:w-auto text-sm sm:text-base">
                        <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                        Download HTML
                      </Button>
                      <Button onClick={downloadWebsitePackage} variant="outline" className="flex items-center justify-center gap-2 w-full sm:w-auto text-sm sm:text-base">
                        <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                        Download Package
                      </Button>
                      <Badge variant="secondary" className="text-xs sm:text-sm self-center sm:self-auto">Ready for deployment</Badge>
                    </div>

                    {/* Feedback Rating Section */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 sm:p-6 rounded-lg border border-orange-200 mt-6">
                      <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                        Rate This Website
                      </h4>
                      {!feedbackSubmitted ? (
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="rating-slider" className="text-sm font-medium text-gray-700 mb-2 block">
                              Overall Quality Rating: {feedbackRating}/100
                            </Label>
                            <div className="flex items-center gap-4">
                              <span className="text-sm text-gray-500">Poor</span>
                              <input
                                id="rating-slider"
                                type="range"
                                min="1"
                                max="100"
                                value={feedbackRating}
                                onChange={(e) => setFeedbackRating(parseInt(e.target.value))}
                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                                style={{
                                  background: `linear-gradient(to right, #ef4444 0%, #f59e0b 50%, #10b981 100%)`
                                }}
                              />
                              <span className="text-sm text-gray-500">Excellent</span>
                            </div>
                            <div className="text-center mt-2">
                              <span className={`text-lg font-bold ${
                                feedbackRating >= 80 ? 'text-green-600' : 
                                feedbackRating >= 60 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {feedbackRating >= 80 ? 'Excellent!' : 
                                 feedbackRating >= 60 ? 'Good' : 
                                 feedbackRating >= 40 ? 'Fair' : 'Needs Improvement'}
                              </span>
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="feedback-comment" className="text-sm font-medium text-gray-700 mb-2 block">
                              Comments (Optional)
                            </Label>
                            <Textarea
                              id="feedback-comment"
                              placeholder="Share your thoughts about the generated website..."
                              value={feedbackComment}
                              onChange={(e) => setFeedbackComment(e.target.value)}
                              className="min-h-[80px]"
                            />
                          </div>
                          
                          <Button 
                            onClick={submitFeedback}
                            className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            Submit Feedback
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="text-green-600 text-lg font-semibold mb-2">
                            ✓ Thank you for your feedback!
                          </div>
                          <div className="text-gray-600">
                            Rating: {feedbackRating}/100
                            {feedbackComment && (
                              <div className="mt-2 text-sm bg-white p-3 rounded border">
                                "{feedbackComment}"
                              </div>
                            )}
                          </div>
                          <Button 
                            onClick={() => {
                              setFeedbackSubmitted(false)
                              setFeedbackRating(50)
                              setFeedbackComment('')
                            }}
                            variant="outline"
                            className="mt-3"
                          >
                            Rate Again
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {editMode ? (
                      <div className="space-y-6">
                        <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                          <h4 className="font-semibold text-blue-800 mb-2">Enhanced Edit Mode Active</h4>
                          <p className="text-blue-700 text-sm">Choose your editing method: Natural Language, Structured Forms, or Direct Clicking.</p>
                        </div>
                        
                        <Tabs defaultValue="natural" className="w-full">
                          <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="natural">Natural Language</TabsTrigger>
                            <TabsTrigger value="structured">Structured</TabsTrigger>
                            <TabsTrigger value="direct">Direct Edit</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="natural" className="space-y-4">
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h5 className="font-semibold text-green-800 mb-2">Natural Language Editing</h5>
                              <p className="text-green-700 text-sm mb-3">Tell me what you want to change in plain English!</p>
                              <div className="space-y-3">
                                <Textarea
                                  value={naturalLanguageInput}
                                  onChange={(e) => setNaturalLanguageInput(e.target.value)}
                                  placeholder='Try: "Change company name to TechCorp" or "Make the tagline say Innovation at its finest" or "Change first service to Web Development"'
                                  rows={3}
                                />
                                <Button onClick={processNaturalLanguageEdit} disabled={!naturalLanguageInput.trim()}>
                                  Apply Natural Language Edit
                                </Button>
                              </div>
                              {editingHistory.length > 0 && (
                                <div className="mt-4">
                                  <h6 className="font-medium text-green-800 mb-2">Recent Edits:</h6>
                                  <div className="space-y-1">
                                    {editingHistory.slice(-3).map((edit, index) => (
                                      <div key={index} className="text-sm text-green-600 bg-green-100 p-2 rounded">
                                        "{edit}"
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="structured" className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-4">
                                <div>
                                  <Label>Company Name</Label>
                                  <Input
                                    value={editableContent.companyName || ''}
                                    onChange={(e) => updateEditableContent('companyName', e.target.value)}
                                    placeholder="Company Name"
                                  />
                                </div>
                                <div>
                                  <Label>Tagline</Label>
                                  <Input
                                    value={editableContent.tagline || ''}
                                    onChange={(e) => updateEditableContent('tagline', e.target.value)}
                                    placeholder="Tagline"
                                  />
                                </div>
                                <div>
                                  <Label>Description</Label>
                                  <Textarea
                                    value={editableContent.description || ''}
                                    onChange={(e) => updateEditableContent('description', e.target.value)}
                                    placeholder="Description"
                                    rows={3}
                                  />
                                </div>
                                <div>
                                  <Label>About Text</Label>
                                  <Textarea
                                    value={editableContent.aboutText || ''}
                                    onChange={(e) => updateEditableContent('aboutText', e.target.value)}
                                    placeholder="About Text"
                                    rows={4}
                                  />
                                </div>
                              </div>
                              
                              <div className="space-y-4">
                                <div>
                                  <Label>Services</Label>
                                  {(editableContent.services || []).map((service, index) => (
                                    <Input
                                      key={index}
                                      value={service}
                                      onChange={(e) => updateEditableContent('services', e.target.value, index)}
                                      placeholder={`Service ${index + 1}`}
                                      className="mb-2"
                                    />
                                  ))}
                                </div>
                                <div>
                                  <Label>Contact Email</Label>
                                  <Input
                                    value={editableContent.contactEmail || ''}
                                    onChange={(e) => updateEditableContent('contactEmail', e.target.value)}
                                    placeholder="Contact Email"
                                  />
                                </div>
                                <div>
                                  <Label>Contact Phone</Label>
                                  <Input
                                    value={editableContent.contactPhone || ''}
                                    onChange={(e) => updateEditableContent('contactPhone', e.target.value)}
                                    placeholder="Contact Phone"
                                  />
                                </div>
                                <div>
                                  <Label>Location</Label>
                                  <Input
                                    value={editableContent.location || ''}
                                    onChange={(e) => updateEditableContent('location', e.target.value)}
                                    placeholder="Location"
                                  />
                                </div>
                              </div>
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="direct" className="space-y-4">
                            <div className="bg-purple-50 p-4 rounded-lg">
                              <h5 className="font-semibold text-purple-800 mb-2">Direct Click Editing</h5>
                              <p className="text-purple-700 text-sm mb-3">Click on any text element in the preview below to edit it directly!</p>
                              <div className="flex gap-2 mb-4">
                                <Button 
                                  onClick={() => {
                                    setDirectEditMode(!directEditMode)
                                    const updatedData = { ...formData, ...editableContent }
                                    const html = !directEditMode ? generateEditableHTML(updatedData) : generateHTMLTemplate(updatedData)
                                    setGeneratedHTML(html)
                                  }}
                                  variant={directEditMode ? "default" : "outline"}
                                >
                                  {directEditMode ? 'Exit Direct Edit' : 'Enable Direct Edit'}
                                </Button>
                              </div>
                              {directEditMode && (
                                <div className="text-sm text-purple-600 bg-purple-100 p-2 rounded">
                                  Direct editing is active! Click on any text in the preview to edit it.
                                </div>
                              )}
                            </div>
                            
                            <div className="border rounded-lg overflow-hidden" style={{ height: '400px' }}>
                              <iframe
                                srcDoc={directEditMode ? generateEditableHTML({ ...formData, ...editableContent }) : generateHTMLTemplate({ ...formData, ...editableContent })}
                                className="w-full h-full"
                                title="Direct Edit Preview"
                              />
                            </div>
                          </TabsContent>
                        </Tabs>
                      </div>
                    ) : (
                      <div className="border rounded-lg overflow-hidden" style={{ height: '600px' }}>
                        <iframe
                          srcDoc={generatedHTML}
                          className="w-full h-full"
                          title="Website Preview"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Globe className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Generate your website to see the preview here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="code">
            <Card>
              <CardHeader>
                <CardTitle>Generated HTML Code</CardTitle>
                <CardDescription>
                  {generatedHTML ? 'Copy and use this HTML code' : 'Generate a website to see the code'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generatedHTML ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => navigator.clipboard.writeText(generatedHTML)}
                        variant="outline"
                      >
                        Copy Code
                      </Button>
                      <Button onClick={downloadHTML} className="flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Download HTML
                      </Button>
                      <Button onClick={downloadWebsitePackage} variant="outline" className="flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Download Package
                      </Button>
                    </div>
                    <pre className="bg-gray-100 p-4 rounded-lg overflow-auto max-h-96 text-sm">
                      <code>{generatedHTML}</code>
                    </pre>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Code className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Generate your website to see the HTML code here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="seo">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  SEO Analysis & Score
                </CardTitle>
                <CardDescription>
                  Comprehensive SEO analysis of your generated website with actionable recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {seoScore ? (
                  <div className="space-y-6">
                    {/* SEO Score Overview */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold text-gray-800">Overall SEO Score</h3>
                        <div className="text-right">
                          <div className={`text-3xl font-bold ${
                            seoScore.percentage >= 80 ? 'text-green-600' : 
                            seoScore.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {seoScore.percentage}%
                          </div>
                          <div className="text-sm text-gray-600">{seoScore.score.toFixed(2)}/{seoScore.maxScore} points</div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full transition-all duration-500 ${
                            seoScore.percentage >= 80 ? 'bg-green-500' : 
                            seoScore.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${seoScore.percentage}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Mathematical Precision: 11 metrics × 9.09 points each = 100 total points
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        {seoScore.percentage >= 80 ? 'Excellent! Your website is well-optimized for search engines.' :
                         seoScore.percentage >= 60 ? 'Good start! A few improvements will boost your SEO significantly.' :
                         'Needs improvement. Follow the recommendations below to enhance your SEO.'}
                      </p>
                    </div>

                    {/* Individual Metric Scores */}
                    <div>
                      <h4 className="text-lg font-semibold mb-4 text-gray-800">Individual Metric Scores</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {seoScore.checks.map((check, index) => (
                          <div key={index} className="bg-white p-3 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium text-gray-800 text-sm">{check.name}</h5>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-gray-600">
                                  {check.score?.toFixed(2) || '0.00'}/9.09
                                </span>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  check.status === 'good' ? 'bg-green-100 text-green-800' :
                                  check.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {check.status === 'good' ? '✓ Good' : 
                                   check.status === 'warning' ? '⚠ Warning' : '✗ Error'}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-600">{check.message}</p>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                              <div 
                                className={`h-1.5 rounded-full ${
                                  check.status === 'good' ? 'bg-green-500' :
                                  check.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${((check.score || 1) / 9.09) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SEO Checks */}
                    <div>
                      <h4 className="text-lg font-semibold mb-4 text-gray-800">SEO Check Results</h4>
                      <div className="space-y-3">
                        {seoScore.checks.map((check, index) => (
                          <div key={index} className={`p-4 rounded-lg border-l-4 ${
                            check.status === 'good' ? 'bg-green-50 border-green-500' :
                            check.status === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                            'bg-red-50 border-red-500'
                          }`}>
                            <div className="flex items-center justify-between">
                              <h5 className="font-medium text-gray-800">{check.name}</h5>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                check.status === 'good' ? 'bg-green-100 text-green-800' :
                                check.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {check.status === 'good' ? '✓ Good' : 
                                 check.status === 'warning' ? '⚠ Warning' : '✗ Error'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{check.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations */}
                    {seoScore.recommendations.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800">Recommendations for Improvement</h4>
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <ul className="space-y-2">
                            {seoScore.recommendations.map((recommendation, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm text-blue-800">
                                <span className="text-blue-600 mt-1">•</span>
                                {recommendation}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* SEO Tips */}
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <h4 className="text-lg font-semibold mb-3 text-orange-800">💡 Pro SEO Tips</h4>
                      <ul className="space-y-2 text-sm text-orange-700">
                        <li>• Use your target keywords naturally in your content</li>
                        <li>• Ensure your website loads quickly (under 3 seconds)</li>
                        <li>• Create valuable, original content that answers user questions</li>
                        <li>• Build quality backlinks from reputable websites</li>
                        <li>• Regularly update your content to keep it fresh and relevant</li>
                        <li>• Use schema markup to help search engines understand your content</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-600 mb-2">No SEO Analysis Available</h3>
                    <p className="text-gray-500 mb-4">Generate a website first to see your SEO score and recommendations.</p>
                    <Button 
                      onClick={() => {
                        // Switch to design tab
                        document.querySelector('[value="form"]').click()
                      }}
                      className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      Go to Design Tab
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learn">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <FileText className="h-6 w-6" />
                  Web Design 101: Understanding Websites
                </CardTitle>
                <CardDescription>
                  Learn the fundamentals of web development and understand what you're creating
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Lesson 1: What is a Website? */}
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Lesson 1: What is a Website?
                  </h3>
                  <div className="space-y-4 text-blue-700">
                    <p>
                      A website is a collection of web pages that are connected together and accessible on the internet. 
                      Think of it like a digital brochure or storefront that people can visit 24/7 from anywhere in the world.
                    </p>
                    <div className="bg-white p-4 rounded border-l-4 border-blue-400">
                      <h4 className="font-semibold mb-2">Key Components:</h4>
                      <ul className="list-disc list-inside space-y-1">
                        <li><strong>Domain Name:</strong> Your website's address (like yourcompany.com)</li>
                        <li><strong>Web Pages:</strong> Individual pages with content (Home, About, Services, Contact)</li>
                        <li><strong>Content:</strong> Text, images, videos that tell your story</li>
                        <li><strong>Design:</strong> Colors, fonts, layout that make it look professional</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Lesson 2: How Websites Work */}
                <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                  <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Lesson 2: How Websites Work
                  </h3>
                  <div className="space-y-4 text-green-700">
                    <p>
                      When someone types your website address into their browser, here's what happens:
                    </p>
                    <div className="bg-white p-4 rounded border-l-4 border-green-400">
                      <ol className="list-decimal list-inside space-y-2">
                        <li>The browser sends a request to find your website</li>
                        <li>A web server (computer) sends back your website files</li>
                        <li>The browser displays your website to the visitor</li>
                        <li>Visitors can click, read, and interact with your content</li>
                      </ol>
                    </div>
                    <div className="bg-green-100 p-3 rounded">
                      <p className="text-sm">
                        <strong>Fun Fact:</strong> This entire process usually takes less than 2 seconds!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lesson 3: What You're Creating */}
                <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                  <h3 className="text-xl font-bold text-purple-800 mb-4 flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Lesson 3: What You're Creating with This Tool
                  </h3>
                  <div className="space-y-4 text-purple-700">
                    <p>
                      This website generator creates a complete, professional website for your business. Here's what you get:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded border-l-4 border-purple-400">
                        <h4 className="font-semibold mb-2">Technical Files:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          <li><strong>HTML:</strong> The structure and content</li>
                          <li><strong>CSS:</strong> The styling and colors</li>
                          <li><strong>Images:</strong> Your logos and photos</li>
                          <li><strong>Responsive Design:</strong> Works on phones and computers</li>
                        </ul>
                      </div>
                      <div className="bg-white p-4 rounded border-l-4 border-purple-400">
                        <h4 className="font-semibold mb-2">Business Features:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          <li><strong>Professional Layout:</strong> Clean, modern design</li>
                          <li><strong>Contact Information:</strong> Easy ways to reach you</li>
                          <li><strong>Service Descriptions:</strong> What you offer</li>
                          <li><strong>SEO Optimized:</strong> Helps people find you on Google</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lesson 4: Understanding File Types */}
                <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
                  <h3 className="text-xl font-bold text-orange-800 mb-4 flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Lesson 4: Understanding Your Website Files
                  </h3>
                  <div className="space-y-4 text-orange-700">
                    <p>
                      When you download your website, you'll get different types of files. Here's what each one does:
                    </p>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded border-l-4 border-orange-400">
                        <h4 className="font-semibold">📄 index.html</h4>
                        <p className="text-sm">The main page of your website. This is what visitors see first.</p>
                      </div>
                      <div className="bg-white p-3 rounded border-l-4 border-orange-400">
                        <h4 className="font-semibold">🎨 styles.css</h4>
                        <p className="text-sm">Controls how your website looks (colors, fonts, layout).</p>
                      </div>
                      <div className="bg-white p-3 rounded border-l-4 border-orange-400">
                        <h4 className="font-semibold">🖼️ images/ folder</h4>
                        <p className="text-sm">Contains your logo, photos, and other images.</p>
                      </div>
                      <div className="bg-white p-3 rounded border-l-4 border-orange-400">
                        <h4 className="font-semibold">📋 README.md</h4>
                        <p className="text-sm">Instructions on how to use and customize your website.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lesson 5: Next Steps */}
                <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                  <h3 className="text-xl font-bold text-yellow-800 mb-4 flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Lesson 5: What Happens Next?
                  </h3>
                  <div className="space-y-4 text-yellow-700">
                    <p>
                      Once you've created your website, here's your journey to getting it online:
                    </p>
                    <div className="bg-white p-4 rounded border-l-4 border-yellow-400">
                      <ol className="list-decimal list-inside space-y-2">
                        <li><strong>Generate:</strong> Create your website using this tool</li>
                        <li><strong>Preview:</strong> Check how it looks and make edits</li>
                        <li><strong>Download:</strong> Get your website files</li>
                        <li><strong>Deploy:</strong> Upload to a hosting service (we'll show you how!)</li>
                        <li><strong>Share:</strong> Your website is now live on the internet!</li>
                      </ol>
                    </div>
                    <div className="bg-yellow-100 p-4 rounded">
                      <p className="text-sm">
                        <strong>Ready to continue?</strong> Head to the <strong>Deploy</strong> tab for step-by-step instructions 
                        on how to put your website on the internet. Don't worry - it's easier than you think!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Reference */}
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Reference: Common Terms</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-gray-700">
                    <div className="space-y-2">
                      <div className="bg-white p-2 rounded">
                        <strong>Domain:</strong> Your website address (yoursite.com)
                      </div>
                      <div className="bg-white p-2 rounded">
                        <strong>Hosting:</strong> Where your website files live
                      </div>
                      <div className="bg-white p-2 rounded">
                        <strong>HTML:</strong> The building blocks of web pages
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-white p-2 rounded">
                        <strong>CSS:</strong> What makes websites look good
                      </div>
                      <div className="bg-white p-2 rounded">
                        <strong>Responsive:</strong> Works on phones and computers
                      </div>
                      <div className="bg-white p-2 rounded">
                        <strong>SEO:</strong> Helps people find you on Google
                      </div>
                    </div>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-lg">
                  <h3 className="text-xl font-bold mb-2">Ready to Build Your Website? 🤘</h3>
                  <p className="mb-4">
                    Now that you understand the basics, head back to the <strong>Design</strong> tab to create your website, 
                    or jump to <strong>Deploy</strong> to learn how to put it online!
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-white text-orange-600">
                      💡 Tip: Start with an example template to see how it works
                    </Badge>
                  </div>
                </div>

              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deploy">
            <Card>
              <CardHeader>
                <CardTitle>Deployment Guidance</CardTitle>
                <CardDescription>
                  Step-by-step instructions to deploy your website to the web
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Quick Start Section */}
                  <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400">
                    <h3 className="text-lg font-semibold text-blue-800 mb-3">🚀 Quick Start</h3>
                    <p className="text-blue-700 mb-4">
                      Ready to deploy? Download your website package and follow these simple steps:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-blue-700">
                      <li>Generate your website using the "Generate Website" button</li>
                      <li>Click "Download Package" to get your complete website files</li>
                      <li>Extract the ZIP file to see your website structure</li>
                      <li>Choose a hosting platform from the options below</li>
                      <li>Upload your files and go live!</li>
                    </ol>
                  </div>

                  {/* Hosting Platforms */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Netlify */}
                    <Card className="border-2 border-green-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-green-700">
                          <Globe className="h-5 w-5" />
                          Netlify (Recommended)
                        </CardTitle>
                        <CardDescription>Free hosting with automatic deployments</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-green-100 text-green-800">FREE</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Go to <a href="https://netlify.com" target="_blank" className="text-blue-600 underline">netlify.com</a></li>
                            <li>Sign up for free account</li>
                            <li>Drag & drop your extracted website folder</li>
                            <li>Get instant live URL!</li>
                          </ol>
                          <p className="text-green-600 font-medium">✅ Custom domains, SSL, CDN included</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Vercel */}
                    <Card className="border-2 border-purple-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-purple-700">
                          <Globe className="h-5 w-5" />
                          Vercel
                        </CardTitle>
                        <CardDescription>Fast deployment with excellent performance</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-purple-100 text-purple-800">FREE</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Visit <a href="https://vercel.com" target="_blank" className="text-blue-600 underline">vercel.com</a></li>
                            <li>Create free account</li>
                            <li>Import your project folder</li>
                            <li>Deploy with one click</li>
                          </ol>
                          <p className="text-purple-600 font-medium">✅ Global CDN, analytics, previews</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* GitHub Pages */}
                    <Card className="border-2 border-gray-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-700">
                          <Globe className="h-5 w-5" />
                          GitHub Pages
                        </CardTitle>
                        <CardDescription>Free hosting directly from GitHub repository</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-gray-100 text-gray-800">FREE</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Create GitHub repository</li>
                            <li>Upload your website files</li>
                            <li>Go to Settings → Pages</li>
                            <li>Enable GitHub Pages</li>
                            <li>Access via username.github.io/repo-name</li>
                          </ol>
                          <p className="text-gray-600 font-medium">✅ Version control, free SSL</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Surge.sh */}
                    <Card className="border-2 border-blue-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-blue-700">
                          <Globe className="h-5 w-5" />
                          Surge.sh
                        </CardTitle>
                        <CardDescription>Simple command-line deployment</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">FREE</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Install: npm install -g surge</li>
                            <li>Navigate to your website folder</li>
                            <li>Run: surge</li>
                            <li>Follow prompts to deploy</li>
                          </ol>
                          <p className="text-blue-600 font-medium">✅ Custom domains, instant deployment</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Firebase Hosting */}
                    <Card className="border-2 border-red-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-700">
                          <Globe className="h-5 w-5" />
                          Firebase Hosting
                        </CardTitle>
                        <CardDescription>Google's hosting platform with global CDN</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-red-100 text-red-800">FREE</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Go to <a href="https://firebase.google.com" target="_blank" className="text-blue-600 underline">firebase.google.com</a></li>
                            <li>Create new project</li>
                            <li>Enable Hosting</li>
                            <li>Upload your files via console</li>
                          </ol>
                          <p className="text-red-600 font-medium">✅ Google infrastructure, analytics</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Traditional Web Hosting */}
                    <Card className="border-2 border-orange-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-700">
                          <Globe className="h-5 w-5" />
                          Traditional Hosting
                        </CardTitle>
                        <CardDescription>cPanel, FTP, or file manager upload</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800">PAID</Badge>
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Popular providers:</p>
                          <p className="text-gray-600 text-xs">Bluehost, SiteGround, HostGator, GoDaddy</p>
                          <p className="font-semibold">Steps:</p>
                          <ol className="list-decimal list-inside space-y-1 text-gray-600">
                            <li>Access your hosting control panel</li>
                            <li>Navigate to File Manager or use FTP</li>
                            <li>Upload files to public_html folder</li>
                            <li>Ensure index.html is in root directory</li>
                          </ol>
                          <p className="text-orange-600 font-medium">✅ Full control, email hosting, databases</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* FAQ Section */}
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">📚 Frequently Asked Questions</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: What files are included in the download package?</h4>
                        <p className="text-gray-600 text-sm">A: Your package includes index.html (main website), styles.css (if extracted), images folder with all uploaded assets, and README.md with deployment instructions.</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: Do I need to know coding to deploy my website?</h4>
                        <p className="text-gray-600 text-sm">A: No! The generated websites are ready to deploy. Simply upload the files to any web hosting service and they'll work immediately.</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: Can I use my own domain name?</h4>
                        <p className="text-gray-600 text-sm">A: Yes! Most hosting platforms (Netlify, Vercel, traditional hosting) support custom domains. Check their documentation for domain setup instructions.</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: How do I update my website after deployment?</h4>
                        <p className="text-gray-600 text-sm">A: Make changes in the generator, download the updated package, and re-upload to your hosting platform. Most platforms support drag-and-drop updates.</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: Are the websites mobile-friendly?</h4>
                        <p className="text-gray-600 text-sm">A: Yes! All generated websites are fully responsive and work perfectly on desktop, tablet, and mobile devices.</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Q: What if I need help with deployment?</h4>
                        <p className="text-gray-600 text-sm">A: Each hosting platform has excellent documentation and support. The README.md file in your download package also includes detailed instructions.</p>
                      </div>
                    </div>
                  </div>

                  {/* Tips Section */}
                  <div className="bg-yellow-50 p-6 rounded-lg border-l-4 border-yellow-400">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-3">💡 Pro Tips</h3>
                    <ul className="space-y-2 text-yellow-700">
                      <li>• <strong>Test locally first:</strong> Open index.html in your browser before deploying</li>
                      <li>• <strong>Keep backups:</strong> Save your download packages for future updates</li>
                      <li>• <strong>Custom domains:</strong> Consider purchasing a professional domain name</li>
                      <li>• <strong>SEO optimization:</strong> Add meta descriptions and optimize images for better search rankings</li>
                      <li>• <strong>Performance:</strong> Compress images and minimize file sizes for faster loading</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// SEO Analysis function
function analyzeSEO(html, formData) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  
  // Weighted scoring system - total 100 points based on SEO importance
  const WEIGHTS = {
    titleTag: 15,        // High priority - most important for SEO
    metaDescription: 15, // High priority - critical for click-through rates
    headingStructure: 12, // High priority - content organization
    mobileResponsive: 10, // High priority - Google mobile-first indexing
    contentLength: 10,   // Medium priority - content quality
    imageOptimization: 8, // Medium priority - accessibility and SEO
    internalLinking: 8,  // Medium priority - site structure
    contactInfo: 7,      // Medium priority - local SEO
    serviceDescriptions: 7, // Medium priority - content quality
    companyInfo: 5,      // Lower priority - basic information
    urlStructure: 3      // Lower priority - technical SEO
  }
  
  const analysis = {
    score: 0,
    maxScore: 100,
    checks: [],
    recommendations: [],
    metrics: []
  }
  
  // Helper function to calculate weighted score
  const calculateWeightedScore = (performance, weight) => {
    // Performance should be between 0 and 1 (0% to 100%)
    const score = Math.max(0.1, Math.min(weight, performance * weight))
    return Math.round(score * 100) / 100 // Round to 2 decimal places
  }
  
  // Helper function to get status based on score and weight
  const getWeightedStatus = (score, weight) => {
    const percentage = (score / weight) * 100
    if (percentage >= 80) return 'good'
    if (percentage >= 50) return 'warning'
    return 'error'
  }
  
  // Metric 1: Title Tag Optimization (15 points - HIGH PRIORITY)
  const title = doc.querySelector('title')
  let titleScore = 0.1
  let titleMessage = 'Missing title tag'
  
  if (title) {
    const titleText = title.textContent.trim()
    const titleLength = titleText.length
    
    if (titleLength >= 30 && titleLength <= 60) {
      titleScore = calculateWeightedScore(1.0, WEIGHTS.titleTag)
      titleMessage = `Perfect title length (${titleLength} characters)`
    } else if (titleLength >= 20 && titleLength <= 70) {
      const performance = titleLength <= 60 ? 
        0.8 + ((60 - Math.abs(titleLength - 45)) / 15) * 0.2 :
        0.7 - ((titleLength - 60) / 20) * 0.3
      titleScore = calculateWeightedScore(Math.max(0.5, performance), WEIGHTS.titleTag)
      titleMessage = `Good title length (${titleLength} characters)`
    } else {
      const performance = titleLength < 20 ? titleLength / 30 * 0.4 : Math.max(0.3, 0.7 - ((titleLength - 70) / 30) * 0.4)
      titleScore = calculateWeightedScore(performance, WEIGHTS.titleTag)
      titleMessage = `Title length needs optimization (${titleLength} characters)`
      analysis.recommendations.push('Optimize title length to 30-60 characters for better SEO')
    }
  } else {
    analysis.recommendations.push('Add a descriptive title tag (30-60 characters)')
  }
  
  analysis.score += titleScore
  analysis.checks.push({ 
    name: 'Title Tag Optimization', 
    status: getWeightedStatus(titleScore, WEIGHTS.titleTag), 
    message: titleMessage,
    score: titleScore,
    maxScore: WEIGHTS.titleTag
  })
  
  // Metric 2: Meta Description (15 points - HIGH PRIORITY)
  const metaDesc = doc.querySelector('meta[name="description"]')
  let metaScore = 0.1
  let metaMessage = 'Missing meta description'
  
  if (metaDesc) {
    const descContent = metaDesc.getAttribute('content') || ''
    const descLength = descContent.length
    
    if (descLength >= 120 && descLength <= 160) {
      metaScore = calculateWeightedScore(1.0, WEIGHTS.metaDescription)
      metaMessage = `Perfect meta description length (${descLength} characters)`
    } else if (descLength >= 100 && descLength <= 180) {
      const performance = descLength <= 160 ? 
        0.8 + ((160 - Math.abs(descLength - 140)) / 20) * 0.2 :
        0.7 - ((descLength - 160) / 30) * 0.3
      metaScore = calculateWeightedScore(Math.max(0.6, performance), WEIGHTS.metaDescription)
      metaMessage = `Good meta description length (${descLength} characters)`
    } else {
      const performance = descLength < 100 ? descLength / 120 * 0.5 : Math.max(0.4, 0.7 - ((descLength - 180) / 40) * 0.3)
      metaScore = calculateWeightedScore(performance, WEIGHTS.metaDescription)
      metaMessage = `Meta description needs optimization (${descLength} characters)`
      analysis.recommendations.push('Optimize meta description to 120-160 characters')
    }
  } else {
    analysis.recommendations.push('Add a compelling meta description (120-160 characters)')
  }
  
  analysis.score += metaScore
  analysis.checks.push({ 
    name: 'Meta Description', 
    status: getWeightedStatus(metaScore, WEIGHTS.metaDescription), 
    message: metaMessage,
    score: metaScore,
    maxScore: WEIGHTS.metaDescription
  })
  
  // Metric 3: Heading Structure (12 points - HIGH PRIORITY)
  const h1s = doc.querySelectorAll('h1')
  const h2s = doc.querySelectorAll('h2')
  const h3s = doc.querySelectorAll('h3')
  let headingScore = 0.1
  let headingMessage = 'No headings found'
  
  if (h1s.length === 1 && h2s.length >= 2) {
    if (h3s.length >= 1) {
      headingScore = calculateWeightedScore(1.0, WEIGHTS.headingStructure)
      headingMessage = `Perfect heading structure (H1: ${h1s.length}, H2: ${h2s.length}, H3: ${h3s.length})`
    } else {
      headingScore = calculateWeightedScore(0.9, WEIGHTS.headingStructure)
      headingMessage = `Good heading structure (H1: ${h1s.length}, H2: ${h2s.length})`
    }
  } else if (h1s.length === 1 && h2s.length >= 1) {
    headingScore = calculateWeightedScore(0.7, WEIGHTS.headingStructure)
    headingMessage = `Decent heading structure (H1: ${h1s.length}, H2: ${h2s.length})`
    analysis.recommendations.push('Add more H2 headings to improve content structure')
  } else if (h1s.length >= 1) {
    const performance = h1s.length === 1 ? 0.5 : Math.max(0.3, 0.5 - ((h1s.length - 1) * 0.1))
    headingScore = calculateWeightedScore(performance, WEIGHTS.headingStructure)
    headingMessage = h1s.length > 1 ? `Too many H1 tags (${h1s.length})` : 'Missing H2 headings'
    analysis.recommendations.push(h1s.length > 1 ? 'Use only one H1 tag per page' : 'Add H2 headings to structure your content')
  } else {
    analysis.recommendations.push('Add proper heading structure (H1, H2, H3) to organize content')
  }
  
  analysis.score += headingScore
  analysis.checks.push({ 
    name: 'Heading Structure', 
    status: getWeightedStatus(headingScore, WEIGHTS.headingStructure), 
    message: headingMessage,
    score: headingScore,
    maxScore: WEIGHTS.headingStructure
  })
  
  // Metric 4: Mobile Responsiveness (10 points - HIGH PRIORITY)
  const viewport = doc.querySelector('meta[name="viewport"]')
  let mobileScore = 0.1
  let mobileMessage = 'Missing viewport meta tag'
  
  if (viewport) {
    const content = viewport.getAttribute('content') || ''
    if (content.includes('width=device-width') && content.includes('initial-scale=1')) {
      mobileScore = calculateWeightedScore(1.0, WEIGHTS.mobileResponsive)
      mobileMessage = 'Perfect mobile responsiveness setup'
    } else {
      mobileScore = calculateWeightedScore(0.7, WEIGHTS.mobileResponsive)
      mobileMessage = 'Viewport tag present but not optimized'
      analysis.recommendations.push('Optimize viewport meta tag with width=device-width, initial-scale=1')
    }
  } else {
    analysis.recommendations.push('Add viewport meta tag for mobile responsiveness')
  }
  
  analysis.score += mobileScore
  analysis.checks.push({ 
    name: 'Mobile Responsiveness', 
    status: getWeightedStatus(mobileScore, WEIGHTS.mobileResponsive), 
    message: mobileMessage,
    score: mobileScore,
    maxScore: WEIGHTS.mobileResponsive
  })
  
  // Metric 5: Content Length (10 points - MEDIUM PRIORITY)
  const textContent = doc.body.textContent || ''
  const wordCount = textContent.trim().split(/\s+/).filter(word => word.length > 0).length
  let contentScore = 0.1
  let contentMessage = 'No content found'
  
  if (wordCount >= 500) {
    contentScore = calculateWeightedScore(1.0, WEIGHTS.contentLength)
    contentMessage = `Excellent content length (${wordCount} words)`
  } else if (wordCount >= 300) {
    const performance = 0.8 + ((wordCount - 300) / 200) * 0.2
    contentScore = calculateWeightedScore(performance, WEIGHTS.contentLength)
    contentMessage = `Good content length (${wordCount} words)`
  } else if (wordCount >= 150) {
    const performance = 0.5 + ((wordCount - 150) / 150) * 0.3
    contentScore = calculateWeightedScore(performance, WEIGHTS.contentLength)
    contentMessage = `Moderate content length (${wordCount} words). Consider adding more.`
    analysis.recommendations.push('Add more content (aim for 300+ words) to provide more value to users')
  } else if (wordCount > 0) {
    const performance = wordCount / 150 * 0.5
    contentScore = calculateWeightedScore(performance, WEIGHTS.contentLength)
    contentMessage = `Content too short (${wordCount} words)`
    analysis.recommendations.push('Add substantial content (300+ words) to improve SEO and user experience')
  }
  
  analysis.score += contentScore
  analysis.checks.push({ 
    name: 'Content Length', 
    status: getWeightedStatus(contentScore, WEIGHTS.contentLength), 
    message: contentMessage,
    score: contentScore,
    maxScore: WEIGHTS.contentLength
  })
  
  // Metric 6: Image Optimization (8 points - MEDIUM PRIORITY)
  const images = doc.querySelectorAll('img')
  let imageScore = 0.1
  let imageMessage = 'No images found'
  
  if (images.length > 0) {
    const imagesWithAlt = Array.from(images).filter(img => img.getAttribute('alt') && img.getAttribute('alt').trim())
    const altCoverage = imagesWithAlt.length / images.length
    
    if (altCoverage === 1) {
      imageScore = calculateWeightedScore(1.0, WEIGHTS.imageOptimization)
      imageMessage = `Perfect image optimization (${images.length}/${images.length} images have alt text)`
    } else if (altCoverage >= 0.8) {
      imageScore = calculateWeightedScore(0.8 + (altCoverage - 0.8) * 1.0, WEIGHTS.imageOptimization)
      imageMessage = `Good image optimization (${imagesWithAlt.length}/${images.length} images have alt text)`
    } else if (altCoverage >= 0.5) {
      imageScore = calculateWeightedScore(0.5 + (altCoverage - 0.5) * 1.0, WEIGHTS.imageOptimization)
      imageMessage = `Moderate image optimization (${imagesWithAlt.length}/${images.length} images have alt text)`
      analysis.recommendations.push('Add alt text to all images for better accessibility and SEO')
    } else {
      imageScore = calculateWeightedScore(altCoverage * 0.5, WEIGHTS.imageOptimization)
      imageMessage = `Poor image optimization (${imagesWithAlt.length}/${images.length} images have alt text)`
      analysis.recommendations.push('Add descriptive alt text to all images')
    }
  }
  
  analysis.score += imageScore
  analysis.checks.push({ 
    name: 'Image Optimization', 
    status: getWeightedStatus(imageScore, WEIGHTS.imageOptimization), 
    message: imageMessage,
    score: imageScore,
    maxScore: WEIGHTS.imageOptimization
  })
  
  // Metric 7: Internal Linking (8 points - MEDIUM PRIORITY)
  const internalLinks = doc.querySelectorAll('a[href^="#"], a[href^="/"], a[href*="' + window.location.hostname + '"]')
  let linkScore = 0.1
  let linkMessage = 'No internal links found'
  
  if (internalLinks.length >= 5) {
    linkScore = calculateWeightedScore(1.0, WEIGHTS.internalLinking)
    linkMessage = `Excellent internal linking (${internalLinks.length} internal links)`
  } else if (internalLinks.length >= 3) {
    const performance = 0.7 + ((internalLinks.length - 3) / 2) * 0.3
    linkScore = calculateWeightedScore(performance, WEIGHTS.internalLinking)
    linkMessage = `Good internal linking (${internalLinks.length} internal links)`
  } else if (internalLinks.length > 0) {
    const performance = internalLinks.length / 3 * 0.6
    linkScore = calculateWeightedScore(performance, WEIGHTS.internalLinking)
    linkMessage = `Limited internal linking (${internalLinks.length} internal links)`
    analysis.recommendations.push('Add more internal links to improve site navigation and SEO')
  } else {
    analysis.recommendations.push('Add internal links to improve site navigation and SEO')
  }
  
  analysis.score += linkScore
  analysis.checks.push({ 
    name: 'Internal Linking', 
    status: getWeightedStatus(linkScore, WEIGHTS.internalLinking), 
    message: linkMessage,
    score: linkScore,
    maxScore: WEIGHTS.internalLinking
  })
  
  // Metric 8: Contact Information (7 points - MEDIUM PRIORITY)
  let contactScore = 0.1
  let contactMessage = 'No contact information found'
  let contactCount = 0
  
  if (formData.contactEmail && formData.contactEmail.trim()) contactCount++
  if (formData.contactPhone && formData.contactPhone.trim()) contactCount++
  if (formData.location && formData.location.trim()) contactCount++
  
  if (contactCount === 3) {
    contactScore = calculateWeightedScore(1.0, WEIGHTS.contactInfo)
    contactMessage = 'Complete contact information (email, phone, location)'
  } else if (contactCount === 2) {
    contactScore = calculateWeightedScore(0.8, WEIGHTS.contactInfo)
    contactMessage = 'Good contact information (2/3 fields completed)'
    analysis.recommendations.push('Add missing contact information for better local SEO')
  } else if (contactCount === 1) {
    contactScore = calculateWeightedScore(0.5, WEIGHTS.contactInfo)
    contactMessage = 'Limited contact information (1/3 fields completed)'
    analysis.recommendations.push('Add complete contact information (email, phone, location)')
  } else {
    analysis.recommendations.push('Add contact information for better user experience and local SEO')
  }
  
  analysis.score += contactScore
  analysis.checks.push({ 
    name: 'Contact Information', 
    status: getWeightedStatus(contactScore, WEIGHTS.contactInfo), 
    message: contactMessage,
    score: contactScore,
    maxScore: WEIGHTS.contactInfo
  })
  
  // Metric 9: Service Descriptions (7 points - MEDIUM PRIORITY)
  let serviceScore = 0.1
  let serviceMessage = 'No service descriptions found'
  
  if (formData.serviceDescriptions && formData.serviceDescriptions.length > 0) {
    const filledDescriptions = formData.serviceDescriptions.filter(desc => desc && desc.trim().length > 20)
    const descriptionCoverage = filledDescriptions.length / formData.serviceDescriptions.length
    
    if (descriptionCoverage === 1 && filledDescriptions.every(desc => desc.length >= 50)) {
      serviceScore = calculateWeightedScore(1.0, WEIGHTS.serviceDescriptions)
      serviceMessage = `Excellent service descriptions (${filledDescriptions.length} detailed descriptions)`
    } else if (descriptionCoverage >= 0.8) {
      serviceScore = calculateWeightedScore(0.8, WEIGHTS.serviceDescriptions)
      serviceMessage = `Good service descriptions (${filledDescriptions.length}/${formData.serviceDescriptions.length} services described)`
    } else if (descriptionCoverage >= 0.5) {
      serviceScore = calculateWeightedScore(0.6, WEIGHTS.serviceDescriptions)
      serviceMessage = `Moderate service descriptions (${filledDescriptions.length}/${formData.serviceDescriptions.length} services described)`
      analysis.recommendations.push('Add detailed descriptions for all services')
    } else {
      serviceScore = calculateWeightedScore(0.3, WEIGHTS.serviceDescriptions)
      serviceMessage = `Poor service descriptions (${filledDescriptions.length}/${formData.serviceDescriptions.length} services described)`
      analysis.recommendations.push('Add comprehensive descriptions for all services (50+ characters each)')
    }
  } else {
    analysis.recommendations.push('Add detailed service descriptions to improve content quality')
  }
  
  analysis.score += serviceScore
  analysis.checks.push({ 
    name: 'Service Descriptions', 
    status: getWeightedStatus(serviceScore, WEIGHTS.serviceDescriptions), 
    message: serviceMessage,
    score: serviceScore,
    maxScore: WEIGHTS.serviceDescriptions
  })
  
  // Metric 10: Company Information (5 points - LOWER PRIORITY)
  let companyScore = 0.1
  let companyMessage = 'Incomplete company information'
  let companyCount = 0
  
  if (formData.companyName && formData.companyName.trim()) companyCount++
  if (formData.tagline && formData.tagline.trim()) companyCount++
  if (formData.description && formData.description.trim().length > 50) companyCount++
  if (formData.aboutText && formData.aboutText.trim().length > 50) companyCount++
  
  if (companyCount === 4) {
    companyScore = calculateWeightedScore(1.0, WEIGHTS.companyInfo)
    companyMessage = 'Complete company information'
  } else if (companyCount >= 3) {
    companyScore = calculateWeightedScore(0.8, WEIGHTS.companyInfo)
    companyMessage = `Good company information (${companyCount}/4 fields completed)`
  } else if (companyCount >= 2) {
    companyScore = calculateWeightedScore(0.6, WEIGHTS.companyInfo)
    companyMessage = `Basic company information (${companyCount}/4 fields completed)`
    analysis.recommendations.push('Complete all company information fields for better branding')
  } else {
    companyScore = calculateWeightedScore(0.3, WEIGHTS.companyInfo)
    companyMessage = `Minimal company information (${companyCount}/4 fields completed)`
    analysis.recommendations.push('Add comprehensive company information (name, tagline, description, about text)')
  }
  
  analysis.score += companyScore
  analysis.checks.push({ 
    name: 'Company Information', 
    status: getWeightedStatus(companyScore, WEIGHTS.companyInfo), 
    message: companyMessage,
    score: companyScore,
    maxScore: WEIGHTS.companyInfo
  })
  
  // Metric 11: URL Structure (3 points - LOWER PRIORITY)
  let urlScore = calculateWeightedScore(0.8, WEIGHTS.urlStructure) // Default good score for generated sites
  let urlMessage = 'Clean URL structure (generated website)'
  
  analysis.score += urlScore
  analysis.checks.push({ 
    name: 'URL Structure', 
    status: getWeightedStatus(urlScore, WEIGHTS.urlStructure), 
    message: urlMessage,
    score: urlScore,
    maxScore: WEIGHTS.urlStructure
  })
  
  // Calculate final percentage
  analysis.percentage = Math.round(analysis.score * 100) / 100
  
  return analysis
}

// Template generation function
function generateHTMLTemplate(data) {
  const { companyName, tagline, description, primaryColor, services, serviceDescriptions, contactEmail, contactPhone, location, aboutText, style } = data
  
  // Calculate darker shade for hover effects
  const darkerColor = adjustColor(primaryColor, -20)
  
  // Get style-specific configurations
  const styleConfig = getStyleConfig(style, primaryColor, darkerColor)
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${companyName} - Professional Services</title>
    <link href="https://fonts.googleapis.com/css2?family=${styleConfig.fontFamily}:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        ${styleConfig.css}
    </style>
</head>
<body>
    ${styleConfig.bodyContent(data)}
    ${styleConfig.javascript}
</body>
</html>`
}

// Style configuration function
function getStyleConfig(style, primaryColor, darkerColor) {
  const configs = {
    professional: {
      fontFamily: 'Inter',
      css: getProfessionalCSS(primaryColor, darkerColor),
      bodyContent: getProfessionalBody,
      javascript: getStandardJavaScript()
    },
    vintage: {
      fontFamily: 'Playfair+Display',
      css: getVintageCSS(primaryColor, darkerColor),
      bodyContent: getVintageBody,
      javascript: getStandardJavaScript()
    },
    edgy: {
      fontFamily: 'Orbitron',
      css: getEdgyCSS(primaryColor, darkerColor),
      bodyContent: getEdgyBody,
      javascript: getStandardJavaScript()
    },
    retro: {
      fontFamily: 'Righteous',
      css: getRetroCSS(primaryColor, darkerColor),
      bodyContent: getRetroBody,
      javascript: getStandardJavaScript()
    },
    minimalist: {
      fontFamily: 'Roboto',
      css: getMinimalistCSS(primaryColor, darkerColor),
      bodyContent: getMinimalistBody,
      javascript: getStandardJavaScript()
    },
    creative: {
      fontFamily: 'Poppins',
      css: getCreativeCSS(primaryColor, darkerColor),
      bodyContent: getCreativeBody,
      javascript: getStandardJavaScript()
    }
  }
  
  return configs[style] || configs.professional
}

// Helper functions
function getServiceIcon(index) {
  const icons = ['cogs', 'chart-line', 'lightbulb', 'shield-alt', 'users', 'rocket']
  return icons[index] || 'star'
}

function adjustColor(color, amount) {
  const usePound = color[0] === '#'
  const col = usePound ? color.slice(1) : color
  const num = parseInt(col, 16)
  let r = (num >> 16) + amount
  let g = (num >> 8 & 0x00FF) + amount
  let b = (num & 0x0000FF) + amount
  r = r > 255 ? 255 : r < 0 ? 0 : r
  g = g > 255 ? 255 : g < 0 ? 0 : g
  b = b > 255 ? 255 : b < 0 ? 0 : b
  return (usePound ? '#' : '') + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0')
}

export default App



// Professional Style Functions
function getProfessionalCSS(primaryColor, darkerColor) {
  return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        :root {
            --primary-color: ${primaryColor};
            --primary-dark: ${darkerColor};
            --white: #FFFFFF;
            --charcoal: #333333;
            --light-gray: #F8F9FA;
            --medium-gray: #6C757D;
            --gradient: linear-gradient(135deg, ${primaryColor} 0%, ${darkerColor} 100%);
        }

        body {
            font-family: 'Inter', sans-serif;
            line-height: 1.6;
            color: var(--charcoal);
            overflow-x: hidden;
        }

        .header {
            background: var(--white);
            box-shadow: 0 2px 20px rgba(0,0,0,0.1);
            position: fixed;
            width: 100%;
            top: 0;
            z-index: 1000;
            transition: all 0.3s ease;
        }

        .nav-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 80px;
        }

        .logo {
            display: flex;
            align-items: center;
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--primary-color);
            text-decoration: none;
        }

        .logo i {
            margin-right: 10px;
            font-size: 2rem;
        }

        .nav-menu {
            display: flex;
            list-style: none;
            gap: 30px;
        }

        .nav-menu a {
            text-decoration: none;
            color: var(--charcoal);
            font-weight: 500;
            transition: color 0.3s ease;
            position: relative;
        }

        .nav-menu a:hover {
            color: var(--primary-color);
        }

        .nav-menu a::after {
            content: '';
            position: absolute;
            width: 0;
            height: 2px;
            bottom: -5px;
            left: 0;
            background: var(--primary-color);
            transition: width 0.3s ease;
        }

        .nav-menu a:hover::after {
            width: 100%;
        }

        .cta-button {
            background: var(--gradient);
            color: var(--white);
            padding: 12px 24px;
            border-radius: 50px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(191, 87, 0, 0.3);
        }

        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(191, 87, 0, 0.4);
        }

        .hero {
            background: var(--gradient);
            color: var(--white);
            padding: 120px 0 80px;
            position: relative;
            overflow: hidden;
        }

        .hero::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
            opacity: 0.3;
        }

        .hero-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
            align-items: center;
            position: relative;
            z-index: 2;
        }

        .hero-content h1 {
            font-size: 3.5rem;
            font-weight: 700;
            margin-bottom: 20px;
            line-height: 1.2;
        }

        .hero-content .highlight {
            color: #FFD700;
        }

        .hero-content p {
            font-size: 1.2rem;
            margin-bottom: 30px;
            opacity: 0.9;
        }

        .hero-buttons {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
        }

        .btn-primary {
            background: var(--white);
            color: var(--primary-color);
            padding: 15px 30px;
            border-radius: 50px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.2);
        }

        .btn-secondary {
            background: transparent;
            color: var(--white);
            padding: 15px 30px;
            border: 2px solid var(--white);
            border-radius: 50px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .btn-secondary:hover {
            background: var(--white);
            color: var(--primary-color);
        }

        .hero-visual {
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .hero-icon {
            font-size: 15rem;
            opacity: 0.8;
            animation: float 6s ease-in-out infinite;
        }

        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
        }

        .services {
            padding: 100px 0;
            background: var(--light-gray);
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }

        .section-header {
            text-align: center;
            margin-bottom: 60px;
        }

        .section-header h2 {
            font-size: 2.5rem;
            font-weight: 700;
            color: var(--charcoal);
            margin-bottom: 15px;
        }

        .section-header p {
            font-size: 1.1rem;
            color: var(--medium-gray);
            max-width: 600px;
            margin: 0 auto;
        }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 40px;
        }

        .service-card {
            background: var(--white);
            padding: 40px;
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }

        .service-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 4px;
            background: var(--gradient);
        }

        .service-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }

        .service-icon {
            font-size: 3rem;
            color: var(--primary-color);
            margin-bottom: 20px;
        }

        .service-card h3 {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 15px;
            color: var(--charcoal);
        }

        .service-card p {
            color: var(--medium-gray);
            margin-bottom: 20px;
        }

        .about {
            padding: 100px 0;
            background: var(--white);
        }

        .about-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
            align-items: center;
        }

        .about-text h2 {
            font-size: 2.5rem;
            font-weight: 700;
            color: var(--charcoal);
            margin-bottom: 20px;
        }

        .about-text p {
            color: var(--medium-gray);
            margin-bottom: 20px;
            font-size: 1.1rem;
        }

        .about-visual {
            display: flex;
            justify-content: center;
            align-items: center;
            background: var(--gradient);
            border-radius: 20px;
            padding: 60px;
            color: var(--white);
        }

        .about-visual i {
            font-size: 8rem;
            opacity: 0.8;
        }

        .contact {
            padding: 100px 0;
            background: var(--charcoal);
            color: var(--white);
        }

        .contact-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
        }

        .contact-info h2 {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 20px;
        }

        .contact-info p {
            opacity: 0.9;
            margin-bottom: 30px;
            font-size: 1.1rem;
        }

        .contact-details {
            list-style: none;
        }

        .contact-details li {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 20px;
            font-size: 1.1rem;
        }

        .contact-details i {
            color: var(--primary-color);
            font-size: 1.2rem;
            width: 20px;
        }

        .contact-form {
            background: rgba(255,255,255,0.1);
            padding: 40px;
            border-radius: 20px;
            backdrop-filter: blur(10px);
        }

        .form-group {
            margin-bottom: 20px;
        }

        .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: 500;
        }

        .form-group input,
        .form-group textarea {
            width: 100%;
            padding: 15px;
            border: none;
            border-radius: 10px;
            background: rgba(255,255,255,0.1);
            color: var(--white);
            font-size: 1rem;
            transition: all 0.3s ease;
        }

        .form-group input::placeholder,
        .form-group textarea::placeholder {
            color: rgba(255,255,255,0.7);
        }

        .form-group input:focus,
        .form-group textarea:focus {
            outline: none;
            background: rgba(255,255,255,0.2);
            box-shadow: 0 0 0 2px var(--primary-color);
        }

        .submit-btn {
            background: var(--primary-color);
            color: var(--white);
            padding: 15px 30px;
            border: none;
            border-radius: 50px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            width: 100%;
            font-size: 1rem;
        }

        .submit-btn:hover {
            background: var(--primary-dark);
            transform: translateY(-2px);
        }

        .footer {
            background: var(--charcoal);
            color: var(--white);
            padding: 40px 0;
            text-align: center;
            border-top: 1px solid rgba(255,255,255,0.1);
        }

        .footer p {
            opacity: 0.8;
        }

        @media (max-width: 768px) {
            .nav-menu {
                display: none;
            }

            .hero-container {
                grid-template-columns: 1fr;
                text-align: center;
            }

            .hero-content h1 {
                font-size: 2.5rem;
            }

            .hero-icon {
                font-size: 8rem;
            }

            .services-grid {
                grid-template-columns: 1fr;
            }

            .about-content {
                grid-template-columns: 1fr;
            }

            .contact-content {
                grid-template-columns: 1fr;
            }
        }
  `
}

function getProfessionalBody(data) {
  const { companyName, tagline, description, services, serviceDescriptions, contactEmail, contactPhone, location, aboutText, images } = data
  
  return `
    <!-- Header -->
    <header class="header">
        <nav class="nav-container">
            <a href="#" class="logo">
                ${images.logo ? `<img src="${images.logo.url}" alt="${companyName} Logo" style="height: 2rem; margin-right: 10px;">` : '<i class="fas fa-star"></i>'}
                ${companyName}
            </a>
            <ul class="nav-menu">
                <li><a href="#home">Home</a></li>
                <li><a href="#services">Services</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
            <a href="#contact" class="cta-button">Get Started</a>
        </nav>
    </header>

    <!-- Hero Section -->
    <section id="home" class="hero" ${images.heroImage ? `style="background-image: linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${images.heroImage.url}'); background-size: cover; background-position: center;"` : ''}>
        <div class="hero-container">
            <div class="hero-content">
                <h1>${tagline || companyName}</h1>
                <p>${description}</p>
                <div class="hero-buttons">
                    <a href="#services" class="btn-primary">
                        <i class="fas fa-rocket"></i>
                        Explore Services
                    </a>
                    <a href="#contact" class="btn-secondary">
                        <i class="fas fa-phone"></i>
                        Get In Touch
                    </a>
                </div>
            </div>
            <div class="hero-visual">
                ${images.heroImage ? '' : '<i class="fas fa-lightbulb hero-icon"></i>'}
            </div>
        </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="services">
        <div class="container">
            <div class="section-header">
                <h2>Our Services</h2>
                <p>Professional solutions tailored to your business needs</p>
            </div>
            <div class="services-grid">
                ${services.filter(service => service.trim()).map((service, index) => `
                <div class="service-card">
                    ${images.serviceImages[index] ? 
                      `<img src="${images.serviceImages[index].url}" alt="${service}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 10px; margin-bottom: 20px;">` :
                      `<i class="fas fa-${getServiceIcon(index)} service-icon"></i>`
                    }
                    <h3>${service}</h3>
                    <p>${serviceDescriptions && serviceDescriptions[index] && serviceDescriptions[index].trim() ? 
                        serviceDescriptions[index] : 
                        `Professional ${service.toLowerCase()} services designed to help your business grow and succeed.`}</p>
                </div>
                `).join('')}
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="about">
        <div class="container">
            <div class="about-content">
                <div class="about-text">
                    <h2>About ${companyName}</h2>
                    <p>${aboutText || `${companyName} is dedicated to providing exceptional professional services to help businesses achieve their goals. Our team of experts brings years of experience and innovative solutions to every project.`}</p>
                    <p>We pride ourselves on delivering quality results and building lasting relationships with our clients.</p>
                </div>
                <div class="about-visual">
                    ${images.aboutImage ? 
                      `<img src="${images.aboutImage.url}" alt="About ${companyName}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 20px;">` :
                      '<i class="fas fa-users"></i>'
                    }
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact">
        <div class="container">
            <div class="contact-content">
                <div class="contact-info">
                    <h2>Get In Touch</h2>
                    <p>Ready to take your business to the next level? Contact us today to discuss your needs.</p>
                    <ul class="contact-details">
                        ${contactEmail ? `<li><i class="fas fa-envelope"></i><span>${contactEmail}</span></li>` : ''}
                        ${contactPhone ? `<li><i class="fas fa-phone"></i><span>${contactPhone}</span></li>` : ''}
                        ${location ? `<li><i class="fas fa-map-marker-alt"></i><span>${location}</span></li>` : ''}
                        <li><i class="fas fa-clock"></i><span>Mon-Fri: 9AM-5PM</span></li>
                    </ul>
                </div>
                <div class="contact-form">
                    <form>
                        <div class="form-group">
                            <label for="name">Full Name</label>
                            <input type="text" id="name" name="name" placeholder="Your Name" required>
                        </div>
                        <div class="form-group">
                            <label for="email">Email Address</label>
                            <input type="email" id="email" name="email" placeholder="your.email@company.com" required>
                        </div>
                        <div class="form-group">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" rows="4" placeholder="Tell us about your project..."></textarea>
                        </div>
                        <button type="submit" class="submit-btn">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <p>&copy; 2025 ${companyName}. All rights reserved.</p>
        </div>
    </footer>
  `
}

// Vintage Style Functions
function getVintageCSS(primaryColor, darkerColor) {
  return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        :root {
            --primary-color: ${primaryColor};
            --primary-dark: ${darkerColor};
            --cream: #F5F5DC;
            --dark-brown: #8B4513;
            --gold: #DAA520;
            --sepia: #704214;
            --parchment: #F0E68C;
        }

        body {
            font-family: 'Playfair Display', serif;
            line-height: 1.8;
            color: var(--dark-brown);
            background: var(--cream);
            overflow-x: hidden;
        }

        .header {
            background: var(--cream);
            border-bottom: 3px solid var(--gold);
            position: fixed;
            width: 100%;
            top: 0;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(139, 69, 19, 0.2);
        }

        .nav-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 80px;
        }

        .logo {
            display: flex;
            align-items: center;
            font-size: 1.8rem;
            font-weight: 700;
            color: var(--primary-color);
            text-decoration: none;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }

        .logo i {
            margin-right: 10px;
            font-size: 2.2rem;
        }

        .nav-menu {
            display: flex;
            list-style: none;
            gap: 40px;
        }

        .nav-menu a {
            text-decoration: none;
            color: var(--dark-brown);
            font-weight: 500;
            font-size: 1.1rem;
            transition: all 0.3s ease;
            position: relative;
        }

        .nav-menu a:hover {
            color: var(--primary-color);
            text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
        }

        .cta-button {
            background: linear-gradient(135deg, var(--gold) 0%, var(--primary-color) 100%);
            color: var(--cream);
            padding: 15px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(218, 165, 32, 0.3);
            border: 2px solid var(--gold);
        }

        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(218, 165, 32, 0.4);
        }

        .hero {
            background: linear-gradient(135deg, var(--parchment) 0%, var(--cream) 100%);
            color: var(--dark-brown);
            padding: 120px 0 80px;
            position: relative;
            overflow: hidden;
        }

        .hero::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="vintage" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="rgba(139,69,19,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23vintage)"/></svg>');
            opacity: 0.5;
        }

        .hero-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
            align-items: center;
            position: relative;
            z-index: 2;
        }

        .hero-content h1 {
            font-size: 4rem;
            font-weight: 700;
            margin-bottom: 25px;
            line-height: 1.2;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }

        .hero-content p {
            font-size: 1.3rem;
            margin-bottom: 35px;
            font-style: italic;
        }

        .hero-buttons {
            display: flex;
            gap: 25px;
            flex-wrap: wrap;
        }

        .btn-primary {
            background: var(--gold);
            color: var(--dark-brown);
            padding: 18px 35px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            border: 2px solid var(--gold);
        }

        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(218, 165, 32, 0.3);
        }

        .btn-secondary {
            background: transparent;
            color: var(--dark-brown);
            padding: 18px 35px;
            border: 2px solid var(--dark-brown);
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .btn-secondary:hover {
            background: var(--dark-brown);
            color: var(--cream);
        }

        .hero-visual {
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .hero-icon {
            font-size: 12rem;
            color: var(--gold);
            opacity: 0.7;
            animation: vintage-float 8s ease-in-out infinite;
        }

        @keyframes vintage-float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-15px) rotate(5deg); }
        }

        .services {
            padding: 100px 0;
            background: var(--cream);
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 20px;
        }

        .section-header {
            text-align: center;
            margin-bottom: 70px;
        }

        .section-header h2 {
            font-size: 3rem;
            font-weight: 700;
            color: var(--dark-brown);
            margin-bottom: 20px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
        }

        .section-header p {
            font-size: 1.2rem;
            color: var(--sepia);
            max-width: 600px;
            margin: 0 auto;
            font-style: italic;
        }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 40px;
        }

        .service-card {
            background: var(--parchment);
            padding: 45px;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(139, 69, 19, 0.15);
            transition: all 0.3s ease;
            position: relative;
            border: 2px solid var(--gold);
        }

        .service-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 15px 35px rgba(139, 69, 19, 0.2);
        }

        .service-icon {
            font-size: 3.5rem;
            color: var(--primary-color);
            margin-bottom: 25px;
        }

        .service-card h3 {
            font-size: 1.6rem;
            font-weight: 600;
            margin-bottom: 18px;
            color: var(--dark-brown);
        }

        .service-card p {
            color: var(--sepia);
            margin-bottom: 20px;
            font-size: 1.1rem;
        }

        .about {
            padding: 100px 0;
            background: var(--parchment);
        }

        .about-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
            align-items: center;
        }

        .about-text h2 {
            font-size: 3rem;
            font-weight: 700;
            color: var(--dark-brown);
            margin-bottom: 25px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
        }

        .about-text p {
            color: var(--sepia);
            margin-bottom: 20px;
            font-size: 1.2rem;
        }

        .about-visual {
            display: flex;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, var(--gold) 0%, var(--primary-color) 100%);
            border-radius: 15px;
            padding: 60px;
            color: var(--cream);
            border: 3px solid var(--dark-brown);
        }

        .about-visual i {
            font-size: 8rem;
            opacity: 0.9;
        }

        .contact {
            padding: 100px 0;
            background: var(--dark-brown);
            color: var(--cream);
        }

        .contact-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 60px;
        }

        .contact-info h2 {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 25px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
        }

        .contact-info p {
            opacity: 0.9;
            margin-bottom: 35px;
            font-size: 1.2rem;
            font-style: italic;
        }

        .contact-details {
            list-style: none;
        }

        .contact-details li {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 25px;
            font-size: 1.2rem;
        }

        .contact-details i {
            color: var(--gold);
            font-size: 1.3rem;
            width: 25px;
        }

        .contact-form {
            background: rgba(245, 245, 220, 0.1);
            padding: 45px;
            border-radius: 15px;
            backdrop-filter: blur(10px);
            border: 2px solid var(--gold);
        }

        .form-group {
            margin-bottom: 25px;
        }

        .form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            font-size: 1.1rem;
        }

        .form-group input,
        .form-group textarea {
            width: 100%;
            padding: 18px;
            border: 2px solid var(--gold);
            border-radius: 8px;
            background: rgba(245, 245, 220, 0.1);
            color: var(--cream);
            font-size: 1rem;
            transition: all 0.3s ease;
        }

        .form-group input::placeholder,
        .form-group textarea::placeholder {
            color: rgba(245, 245, 220, 0.7);
        }

        .form-group input:focus,
        .form-group textarea:focus {
            outline: none;
            background: rgba(245, 245, 220, 0.2);
            border-color: var(--primary-color);
        }

        .submit-btn {
            background: var(--gold);
            color: var(--dark-brown);
            padding: 18px 35px;
            border: none;
            border-radius: 25px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            width: 100%;
            font-size: 1.1rem;
        }

        .submit-btn:hover {
            background: var(--primary-color);
            transform: translateY(-2px);
        }

        .footer {
            background: var(--sepia);
            color: var(--cream);
            padding: 50px 0;
            text-align: center;
            border-top: 3px solid var(--gold);
        }

        .footer p {
            opacity: 0.9;
            font-size: 1.1rem;
        }

        @media (max-width: 768px) {
            .nav-menu {
                display: none;
            }

            .hero-container {
                grid-template-columns: 1fr;
                text-align: center;
            }

            .hero-content h1 {
                font-size: 2.8rem;
            }

            .hero-icon {
                font-size: 8rem;
            }

            .services-grid {
                grid-template-columns: 1fr;
            }

            .about-content {
                grid-template-columns: 1fr;
            }

            .contact-content {
                grid-template-columns: 1fr;
            }
        }
  `
}

function getVintageBody(data) {
  const { companyName, tagline, description, services, serviceDescriptions, contactEmail, contactPhone, location, aboutText, images } = data
  
  return `
    <!-- Header -->
    <header class="header">
        <nav class="nav-container">
            <a href="#" class="logo">
                ${images.logo ? `<img src="${images.logo.url}" alt="${companyName} Logo" style="height: 2.5rem; margin-right: 10px;">` : '<i class="fas fa-crown"></i>'}
                ${companyName}
            </a>
            <ul class="nav-menu">
                <li><a href="#home">Home</a></li>
                <li><a href="#services">Services</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
            <a href="#contact" class="cta-button">Get Started</a>
        </nav>
    </header>

    <!-- Hero Section -->
    <section id="home" class="hero" ${images.heroImage ? `style="background-image: linear-gradient(rgba(139,69,19,0.7), rgba(139,69,19,0.7)), url('${images.heroImage.url}'); background-size: cover; background-position: center;"` : ''}>
        <div class="hero-container">
            <div class="hero-content">
                <h1>${tagline || companyName}</h1>
                <p>${description}</p>
                <div class="hero-buttons">
                    <a href="#services" class="btn-primary">
                        <i class="fas fa-gem"></i>
                        Explore Services
                    </a>
                    <a href="#contact" class="btn-secondary">
                        <i class="fas fa-envelope"></i>
                        Get In Touch
                    </a>
                </div>
            </div>
            <div class="hero-visual">
                ${images.heroImage ? '' : '<i class="fas fa-crown hero-icon"></i>'}
            </div>
        </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="services">
        <div class="container">
            <div class="section-header">
                <h2>Our Services</h2>
                <p>Timeless excellence in professional services</p>
            </div>
            <div class="services-grid">
                ${services.filter(service => service.trim()).map((service, index) => `
                <div class="service-card">
                    ${images.serviceImages[index] ? 
                      `<img src="${images.serviceImages[index].url}" alt="${service}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 15px; margin-bottom: 20px; border: 3px solid #8B4513;">` :
                      `<i class="fas fa-${getServiceIcon(index)} service-icon"></i>`
                    }
                    <h3>${service}</h3>
                    <p>${serviceDescriptions && serviceDescriptions[index] && serviceDescriptions[index].trim() ? 
                        serviceDescriptions[index] : 
                        `Distinguished ${service.toLowerCase()} services crafted with traditional values and modern expertise.`}</p>
                </div>
                `).join('')}
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="about">
        <div class="container">
            <div class="about-content">
                <div class="about-text">
                    <h2>About ${companyName}</h2>
                    <p>${aboutText || `${companyName} represents a tradition of excellence, combining time-honored values with contemporary innovation. Our heritage of quality service spans generations of satisfied clients.`}</p>
                    <p>We believe in the enduring principles of craftsmanship, integrity, and personalized attention to every detail.</p>
                </div>
                <div class="about-visual">
                    ${images.aboutImage ? 
                      `<img src="${images.aboutImage.url}" alt="About ${companyName}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 20px; border: 4px solid #8B4513;">` :
                      '<i class="fas fa-users"></i>'
                    }
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact">
        <div class="container">
            <div class="contact-content">
                <div class="contact-info">
                    <h2>Get In Touch</h2>
                    <p>We would be honored to discuss how our distinguished services can benefit your enterprise.</p>
                    <ul class="contact-details">
                        ${contactEmail ? `<li><i class="fas fa-envelope"></i><span>${contactEmail}</span></li>` : ''}
                        ${contactPhone ? `<li><i class="fas fa-phone"></i><span>${contactPhone}</span></li>` : ''}
                        ${location ? `<li><i class="fas fa-map-marker-alt"></i><span>${location}</span></li>` : ''}
                        <li><i class="fas fa-clock"></i><span>Mon-Fri: 9AM-5PM</span></li>
                    </ul>
                </div>
                <div class="contact-form">
                    <form>
                        <div class="form-group">
                            <label for="name">Full Name</label>
                            <input type="text" id="name" name="name" placeholder="Your Name" required>
                        </div>
                        <div class="form-group">
                            <label for="email">Email Address</label>
                            <input type="email" id="email" name="email" placeholder="your.email@company.com" required>
                        </div>
                        <div class="form-group">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" rows="4" placeholder="Tell us about your needs..."></textarea>
                        </div>
                        <button type="submit" class="submit-btn">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <p>&copy; 2025 ${companyName}. A tradition of excellence.</p>
        </div>
    </footer>
  `
}

function getStandardJavaScript() {
  return `
    <script>
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Header scroll effect
        window.addEventListener('scroll', function() {
            const header = document.querySelector('.header');
            if (window.scrollY > 100) {
                header.style.background = 'rgba(255, 255, 255, 0.95)';
                header.style.backdropFilter = 'blur(10px)';
            } else {
                header.style.background = 'var(--white)';
                header.style.backdropFilter = 'none';
            }
        });

        // Form submission
        document.querySelector('.contact-form form').addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your message! We\\'ll get back to you soon.');
            this.reset();
        });
    </script>
  `
}

// Placeholder functions for other styles (simplified for now)
function getEdgyCSS(primaryColor, darkerColor) {
  return getProfessionalCSS(primaryColor, darkerColor).replace(/Inter/g, 'Orbitron').replace(/border-radius: 20px/g, 'border-radius: 0px').replace(/border-radius: 50px/g, 'border-radius: 0px')
}

function getEdgyBody(data) {
  return getProfessionalBody(data).replace(/fas fa-star/g, 'fas fa-bolt').replace(/fas fa-lightbulb/g, 'fas fa-fire').replace(/fas fa-users/g, 'fas fa-skull')
}

function getRetroCSS(primaryColor, darkerColor) {
  return getProfessionalCSS(primaryColor, darkerColor).replace(/Inter/g, 'Righteous').replace(/#F8F9FA/g, '#FF6B6B').replace(/#333333/g, '#4ECDC4')
}

function getRetroBody(data) {
  return getProfessionalBody(data).replace(/fas fa-star/g, 'fas fa-record-vinyl').replace(/fas fa-lightbulb/g, 'fas fa-music').replace(/fas fa-users/g, 'fas fa-headphones')
}

function getMinimalistCSS(primaryColor, darkerColor) {
  return getProfessionalCSS(primaryColor, darkerColor).replace(/Inter/g, 'Roboto').replace(/box-shadow: [^;]+;/g, '').replace(/border-radius: 20px/g, 'border-radius: 4px')
}

function getMinimalistBody(data) {
  return getProfessionalBody(data).replace(/fas fa-star/g, 'fas fa-circle').replace(/fas fa-lightbulb/g, 'fas fa-square').replace(/fas fa-users/g, 'fas fa-minus')
}

function getCreativeCSS(primaryColor, darkerColor) {
  return getProfessionalCSS(primaryColor, darkerColor).replace(/Inter/g, 'Poppins').replace(/linear-gradient\([^)]+\)/g, `radial-gradient(circle, ${primaryColor} 0%, ${darkerColor} 100%)`)
}

function getCreativeBody(data) {
  return getProfessionalBody(data).replace(/fas fa-star/g, 'fas fa-palette').replace(/fas fa-lightbulb/g, 'fas fa-magic').replace(/fas fa-users/g, 'fas fa-paint-brush')
}

