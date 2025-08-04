import React, { useState, useCallback, useMemo, Suspense, lazy } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Download, Eye, Code, Palette, Globe, Zap, Upload, FileText, Star } from 'lucide-react'

// Lazy load components for better performance
const CompanyInfoForm = lazy(() => import('./components/forms/CompanyInfoForm.jsx'))
const ServicesForm = lazy(() => import('./components/forms/ServicesForm.jsx'))
const ContactForm = lazy(() => import('./components/forms/ContactForm.jsx'))
const ImageUploadForm = lazy(() => import('./components/forms/ImageUploadForm.jsx'))
const CustomizationForm = lazy(() => import('./components/forms/CustomizationForm.jsx'))
const PromptEngineerForm = lazy(() => import('./components/forms/PromptEngineerForm.jsx'))
const SEOAnalysis = lazy(() => import('./components/seo/SEOAnalysis.jsx').then(module => ({ default: module.SEOAnalysis })))

// Import optimized hooks and utilities
import useWebsiteGenerator from './hooks/useWebsiteGenerator.js'
import { generateHTMLTemplate, getTemplateExamples } from './utils/templateGenerator.js'
import { parsePromptToFormData, validateFormData } from './utils/promptParser.js'
import { useSEOAnalysis } from './components/seo/SEOAnalysis.jsx'
import './App.css'

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
  </div>
)

// Memoized HTML Upload component
const HTMLUploadSection = React.memo(({ onHTMLUpload, onHTMLPaste, uploadedHTML }) => {
  return (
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
                onChange={onHTMLUpload}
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
                    onHTMLPaste(e.target.value)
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
  )
})

HTMLUploadSection.displayName = 'HTMLUploadSection'

// Memoized Template Selection component
const TemplateSelection = React.memo(({ selectedTemplate, onTemplateChange, onLoadExample }) => {
  const templates = useMemo(() => getTemplateExamples(), [])
  
  return (
    <Card className="border-2 border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="text-orange-800">Example Templates</CardTitle>
        <CardDescription className="text-orange-700">
          Start with one of our professional templates
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="template">Choose Template</Label>
          <Select value={selectedTemplate} onValueChange={onTemplateChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a template" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="texasLonghorns">Texas Longhorns AI</SelectItem>
              <SelectItem value="rehearsalAI">The Rehearsal AI</SelectItem>
              <SelectItem value="mentalWealth101">Mental Wealth 101</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button 
          onClick={onLoadExample}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white"
        >
          Load Example
        </Button>
      </CardContent>
    </Card>
  )
})

TemplateSelection.displayName = 'TemplateSelection'

// Memoized Feedback component
const FeedbackSection = React.memo(({ onSubmitFeedback, feedbackSubmitted }) => {
  const [rating, setRating] = useState(50)
  const [comment, setComment] = useState('')

  const handleSubmit = useCallback(() => {
    onSubmitFeedback(rating, comment)
    setRating(50)
    setComment('')
  }, [rating, comment, onSubmitFeedback])

  if (feedbackSubmitted) {
    return (
      <div className="bg-green-100 border border-green-300 rounded-lg p-4 text-center">
        <div className="text-green-800 font-medium mb-2">Thank you for your feedback!</div>
        <p className="text-green-700 text-sm">Your input helps us improve the website generator.</p>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5" />
          Rate This Website
        </CardTitle>
        <CardDescription>
          Help us improve by rating the generated website
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="rating">Rating (1-100)</Label>
          <div className="flex items-center gap-4 mt-2">
            <input
              id="rating"
              type="range"
              min="1"
              max="100"
              value={rating}
              onChange={(e) => setRating(parseInt(e.target.value))}
              className="flex-1"
            />
            <Badge variant="outline" className="min-w-[60px] text-center">
              {rating}/100
            </Badge>
          </div>
        </div>
        <div>
          <Label htmlFor="comment">Comments (Optional)</Label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts about the generated website..."
            className="mt-2"
          />
        </div>
        <Button onClick={handleSubmit} className="w-full">
          Submit Feedback
        </Button>
      </CardContent>
    </Card>
  )
})

FeedbackSection.displayName = 'FeedbackSection'

// Main App component
function App() {
  const {
    formData,
    generatedHTML,
    setGeneratedHTML,
    seoScore,
    setSeoScore,
    uploadedHTML,
    setUploadedHTML,
    handleInputChange,
    handleServiceChange,
    handleServiceDescriptionChange,
    addService,
    removeService,
    handleImageUpload,
    removeImage,
    loadTemplate,
    isFormValid
  } = useWebsiteGenerator()

  const [selectedTemplate, setSelectedTemplate] = useState('texasLonghorns')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [isPromptGenerating, setIsPromptGenerating] = useState(false)

  // Memoized SEO analysis
  const seoAnalysis = useSEOAnalysis(generatedHTML, formData)

  // Prompt generation handler
  const handlePromptGenerate = useCallback(async (prompt) => {
    setIsPromptGenerating(true)
    try {
      // Parse the prompt to extract form data
      const parsedData = await parsePromptToFormData(prompt)
      const validatedData = validateFormData(parsedData)
      
      // Update all form fields with parsed data
      Object.entries(validatedData).forEach(([key, value]) => {
        if (key === 'services' && Array.isArray(value)) {
          // Handle services array specially
          value.forEach((service, index) => {
            if (service.trim()) {
              handleServiceChange(index, service.trim())
            }
          })
        } else if (key !== 'images') {
          // Handle all other fields except images
          handleInputChange(key, value)
        }
      })
      
      // Show success message or notification
      console.log('Prompt successfully parsed and form populated!')
      
    } catch (error) {
      console.error('Error parsing prompt:', error)
      alert('Failed to parse prompt. Please try again or fill the form manually.')
    } finally {
      setIsPromptGenerating(false)
    }
  }, [handleInputChange, handleServiceChange])

  // Memoized handlers
  const handleHTMLUpload = useCallback((event) => {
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
  }, [setUploadedHTML])

  const handleHTMLPaste = useCallback((htmlContent) => {
    setUploadedHTML(htmlContent)
    parseHTMLContent(htmlContent)
  }, [setUploadedHTML])

  const parseHTMLContent = useCallback((htmlContent) => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(htmlContent, 'text/html')
    
    const title = doc.querySelector('title')?.textContent || 
                  doc.querySelector('h1')?.textContent || 
                  doc.querySelector('.company-name')?.textContent || ''
    
    const tagline = doc.querySelector('.tagline')?.textContent || 
                    doc.querySelector('.subtitle')?.textContent ||
                    doc.querySelector('h2')?.textContent || ''
    
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || ''
    const firstPara = doc.querySelector('p')?.textContent || ''
    const description = metaDesc || firstPara
    
    const serviceElements = doc.querySelectorAll('.service, .services li, .service-item')
    const services = Array.from(serviceElements).slice(0, 5).map(el => 
      el.textContent.trim().split('\n')[0].trim()
    )
    
    while (services.length < 3) {
      services.push('')
    }
    
    const emailElement = doc.querySelector('a[href^="mailto:"]')
    const email = emailElement ? emailElement.getAttribute('href').replace('mailto:', '') : ''
    
    const phoneElement = doc.querySelector('a[href^="tel:"]')
    const phone = phoneElement ? phoneElement.getAttribute('href').replace('tel:', '') : ''
    
    const aboutElement = doc.querySelector('.about, .about-text, .description')
    const aboutText = aboutElement ? aboutElement.textContent.trim() : ''
    
    // Update form data with parsed content
    handleInputChange('companyName', title)
    handleInputChange('tagline', tagline)
    handleInputChange('description', description)
    handleInputChange('services', services)
    handleInputChange('contactEmail', email)
    handleInputChange('contactPhone', phone)
    handleInputChange('aboutText', aboutText)
    
    setGeneratedHTML(htmlContent)
  }, [handleInputChange, setGeneratedHTML])

  const handleLoadExample = useCallback(() => {
    const templates = getTemplateExamples()
    loadTemplate(templates[selectedTemplate])
  }, [selectedTemplate, loadTemplate])

  const generateWebsite = useCallback(() => {
    try {
      const html = generateHTMLTemplate(formData)
      setGeneratedHTML(html)
      setSeoScore(seoAnalysis)
    } catch (error) {
      console.error('Error generating website:', error)
    }
  }, [formData, setGeneratedHTML, setSeoScore, seoAnalysis])

  const downloadHTML = useCallback(() => {
    const blob = new Blob([generatedHTML], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${formData.companyName.toLowerCase().replace(/\s+/g, '-')}-website.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [generatedHTML, formData.companyName])

  const downloadWebsitePackage = useCallback(async () => {
    const JSZip = (await import('jszip')).default
    const zip = new JSZip()
    
    zip.file('index.html', generatedHTML)
    
    const cssContent = generatedHTML.match(/<style>([\s\S]*?)<\/style>/)?.[1]
    if (cssContent) {
      zip.file('styles.css', cssContent)
    }
    
    const imagesFolder = zip.folder('images')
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
    
    await Promise.all(imagePromises)
    
    const readmeContent = `# ${formData.companyName} Website

This package contains your generated website files:

- index.html - Main website file
- styles.css - Stylesheet (if extracted)
- images/ - Folder containing uploaded images

## Deployment Instructions

1. Upload all files to your web hosting service
2. Ensure the folder structure is maintained
3. Point your domain to the index.html file

Generated by Texas Longhorns AI Website Generator
Hook 'em Horns! 🤘`
    
    zip.file('README.md', readmeContent)
    
    const content = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(content)
    const a = document.createElement('a')
    a.href = url
    a.download = `${formData.companyName.toLowerCase().replace(/\s+/g, '-')}-website-package.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [generatedHTML, formData])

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

  const handleSubmitFeedback = useCallback((rating, comment) => {
    const feedback = {
      id: Date.now(),
      rating,
      comment,
      timestamp: new Date().toLocaleString(),
      websiteData: {
        companyName: formData.companyName,
        style: formData.style,
        services: formData.services.filter(s => s.trim() !== '')
      }
    }
    
    console.log('Feedback submitted:', feedback)
    setFeedbackSubmitted(true)
    
    // Reset feedback after 3 seconds
    setTimeout(() => setFeedbackSubmitted(false), 3000)
  }, [formData])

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
          <TabsList className="tabs-list">
            <TabsTrigger value="form" className="tab-trigger">
              <Palette className="h-4 w-4" />
              <span className="hidden sm:inline">Design</span>
            </TabsTrigger>
            <TabsTrigger value="preview" className="tab-trigger">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Preview</span>
            </TabsTrigger>
            <TabsTrigger value="seo" className="tab-trigger">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">SEO Score</span>
              <span className="sm:hidden">SEO</span>
            </TabsTrigger>
            <TabsTrigger value="code" className="tab-trigger">
              <Code className="h-4 w-4" />
              <span>Code</span>
            </TabsTrigger>
            <TabsTrigger value="learn" className="tab-trigger">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Web Design 101</span>
              <span className="sm:hidden">Learn</span>
            </TabsTrigger>
            <TabsTrigger value="deploy" className="tab-trigger">
              <Globe className="h-4 w-4" />
              <span>Deploy</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="form" className="space-y-6">
            {/* AI Prompt Engineer Section */}
            <Suspense fallback={<LoadingSpinner />}>
              <PromptEngineerForm 
                onPromptGenerate={handlePromptGenerate}
                isGenerating={isPromptGenerating}
              />
            </Suspense>

            {/* HTML Upload Section */}
            <HTMLUploadSection 
              onHTMLUpload={handleHTMLUpload}
              onHTMLPaste={handleHTMLPaste}
              uploadedHTML={uploadedHTML}
            />

            {/* Template Selection */}
            <TemplateSelection
              selectedTemplate={selectedTemplate}
              onTemplateChange={setSelectedTemplate}
              onLoadExample={handleLoadExample}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Company Information */}
              <Suspense fallback={<LoadingSpinner />}>
                <CompanyInfoForm 
                  formData={formData}
                  onInputChange={handleInputChange}
                />
              </Suspense>

              {/* Contact Information */}
              <Suspense fallback={<LoadingSpinner />}>
                <ContactForm 
                  formData={formData}
                  onInputChange={handleInputChange}
                />
              </Suspense>
            </div>

            {/* Services Section */}
            <Suspense fallback={<LoadingSpinner />}>
              <ServicesForm
                formData={formData}
                onServiceChange={handleServiceChange}
                onServiceDescriptionChange={handleServiceDescriptionChange}
                onImageUpload={handleImageUpload}
                onRemoveImage={removeImage}
                onAddService={addService}
                onRemoveService={removeService}
              />
            </Suspense>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Image Upload */}
              <Suspense fallback={<LoadingSpinner />}>
                <ImageUploadForm
                  formData={formData}
                  onImageUpload={handleImageUpload}
                  onRemoveImage={removeImage}
                />
              </Suspense>

              {/* Customization */}
              <Suspense fallback={<LoadingSpinner />}>
                <CustomizationForm
                  formData={formData}
                  onInputChange={handleInputChange}
                />
              </Suspense>
            </div>

            {/* Generate Button */}
            <div className="text-center pt-6">
              <Button 
                onClick={generateWebsite}
                disabled={!isFormValid}
                size="lg"
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 text-lg"
              >
                Generate Website
              </Button>
              {!isFormValid && (
                <p className="text-sm text-orange-600 mt-2">
                  Please fill in company name, tagline, and at least one service to generate your website.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="preview">
            {generatedHTML ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-orange-800">Website Preview</h3>
                  <div className="flex gap-2">
                    <Button onClick={downloadHTML} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download HTML
                    </Button>
                    <Button onClick={downloadWebsitePackage} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download Package
                    </Button>
                  </div>
                </div>
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <iframe
                    srcDoc={generatedHTML}
                    className="w-full h-[600px]"
                    title="Website Preview"
                  />
                </div>
                <FeedbackSection 
                  onSubmitFeedback={handleSubmitFeedback}
                  feedbackSubmitted={feedbackSubmitted}
                />
              </div>
            ) : (
              <div className="text-center py-12">
                <Eye className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Website Generated Yet</h3>
                <p className="text-gray-500">Generate your website first to see the preview</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="seo">
            <Suspense fallback={<LoadingSpinner />}>
              <SEOAnalysis seoScore={seoAnalysis} />
            </Suspense>
          </TabsContent>

          <TabsContent value="code">
            {generatedHTML ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Generated HTML Code
                  </CardTitle>
                  <CardDescription>
                    Copy and customize the generated HTML code
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                      <code>{generatedHTML}</code>
                    </pre>
                    <Button
                      onClick={() => navigator.clipboard.writeText(generatedHTML)}
                      className="absolute top-2 right-2"
                      size="sm"
                      variant="outline"
                    >
                      Copy Code
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12">
                <Code className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Code Generated Yet</h3>
                <p className="text-gray-500">Generate your website first to see the HTML code</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="learn">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Web Design 101
                </CardTitle>
                <CardDescription>
                  Learn the fundamentals of web design and development
                </CardDescription>
              </CardHeader>
              <CardContent className="prose max-w-none">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Chapter 1: Website Fundamentals</h3>
                    <p className="text-gray-700 leading-relaxed">
                      A website is a collection of web pages that are hosted on a server and accessible through the internet. 
                      When you type a web address (URL) into your browser, it sends a request to the server where the website 
                      is stored, and the server sends back the website files to display in your browser.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Chapter 2: Website Structure</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Websites are built using three main technologies: HTML (structure), CSS (styling), and JavaScript (functionality). 
                      HTML creates the basic structure and content, CSS makes it look beautiful with colors and layouts, 
                      and JavaScript adds interactive features.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Chapter 3: Design Principles</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Good web design follows principles like visual hierarchy, color theory, typography, and user experience. 
                      Your website should be easy to navigate, visually appealing, and provide value to your visitors.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Chapter 4: SEO & Performance</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Search Engine Optimization (SEO) helps your website rank higher in search results. 
                      This includes using proper headings, meta descriptions, alt text for images, and creating quality content. 
                      Website performance is also crucial - fast-loading sites provide better user experience.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Chapter 5: Going Live</h3>
                    <p className="text-gray-700 leading-relaxed">
                      To make your website accessible to the world, you need web hosting and a domain name. 
                      Web hosting is like renting space on a server, and a domain name is your website's address on the internet.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deploy">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Deployment Guide
                </CardTitle>
                <CardDescription>
                  Step-by-step instructions to deploy your website
                </CardDescription>
              </CardHeader>
              <CardContent className="prose max-w-none">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Quick Start</h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700">
                      <li>Generate your website using the form</li>
                      <li>Download the website package (ZIP file)</li>
                      <li>Choose a hosting provider (Netlify, Vercel, etc.)</li>
                      <li>Upload your files to the hosting service</li>
                      <li>Configure your custom domain (optional)</li>
                    </ol>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Recommended Hosting Providers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-orange-800">Netlify (Recommended)</h4>
                        <p className="text-sm text-gray-600 mt-1">Free hosting with easy drag & drop deployment</p>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-orange-800">Vercel</h4>
                        <p className="text-sm text-gray-600 mt-1">Fast deployment with excellent performance</p>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-orange-800">GitHub Pages</h4>
                        <p className="text-sm text-gray-600 mt-1">Free hosting directly from GitHub repositories</p>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-orange-800">Firebase Hosting</h4>
                        <p className="text-sm text-gray-600 mt-1">Google's hosting platform with global CDN</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Frequently Asked Questions</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-gray-900">Do I need coding knowledge to deploy?</h4>
                        <p className="text-gray-700 text-sm mt-1">No! Modern hosting platforms make deployment as simple as dragging and dropping files.</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Can I use my own domain name?</h4>
                        <p className="text-gray-700 text-sm mt-1">Yes, most hosting providers allow you to connect custom domains for free.</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">How do I update my website after deployment?</h4>
                        <p className="text-gray-700 text-sm mt-1">Simply regenerate your website, download the new files, and upload them to replace the old ones.</p>
                      </div>
                    </div>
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

export default App

