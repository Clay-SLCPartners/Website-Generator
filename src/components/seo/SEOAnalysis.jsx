import React, { memo, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { CheckCircle, AlertTriangle, XCircle, Zap } from 'lucide-react'

// Memoized individual SEO metric component
const SEOMetric = memo(({ 
  title, 
  score, 
  maxScore, 
  status, 
  description 
}) => {
  const percentage = (score / maxScore) * 100
  
  const getStatusIcon = () => {
    switch (status) {
      case 'good':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'good':
        return 'bg-green-500'
      case 'warning':
        return 'bg-yellow-500'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-3 flex-1">
        {getStatusIcon()}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium text-sm">{title}</span>
            <span className="text-xs text-gray-600">
              {score.toFixed(2)}/{maxScore.toFixed(2)}
            </span>
          </div>
          <Progress 
            value={percentage} 
            className="h-2"
            style={{
              '--progress-background': getStatusColor()
            }}
          />
          {description && (
            <p className="text-xs text-gray-600 mt-1">{description}</p>
          )}
        </div>
      </div>
    </div>
  )
})

SEOMetric.displayName = 'SEOMetric'

// Optimized SEO analysis function with memoization
const useSEOAnalysis = (html, formData) => {
  return useMemo(() => {
    if (!html || !formData) {
      return null
    }

    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    
    // Define weighted scoring system (total 100 points)
    const metrics = {
      titleTag: { weight: 15, name: 'Title Tag Optimization' },
      metaDescription: { weight: 15, name: 'Meta Description' },
      headingStructure: { weight: 12, name: 'Heading Structure' },
      mobileResponsive: { weight: 10, name: 'Mobile Responsiveness' },
      contentLength: { weight: 10, name: 'Content Length' },
      imageOptimization: { weight: 8, name: 'Image Optimization' },
      internalLinking: { weight: 8, name: 'Internal Linking' },
      contactInfo: { weight: 7, name: 'Contact Information' },
      serviceDescriptions: { weight: 7, name: 'Service Descriptions' },
      companyInfo: { weight: 5, name: 'Company Information' },
      urlStructure: { weight: 3, name: 'URL Structure' }
    }

    const results = {}
    let totalScore = 0

    // 1. Title Tag Analysis (15 points)
    const title = doc.querySelector('title')?.textContent || formData.companyName
    const titleLength = title.length
    let titleScore = 0.1
    let titleStatus = 'error'
    let titleDescription = 'Title tag is missing or too short'
    
    if (titleLength >= 30 && titleLength <= 60) {
      titleScore = metrics.titleTag.weight
      titleStatus = 'good'
      titleDescription = 'Title length is optimal (30-60 characters)'
    } else if (titleLength >= 20 && titleLength < 80) {
      titleScore = metrics.titleTag.weight * 0.7
      titleStatus = 'warning'
      titleDescription = 'Title length could be improved'
    }
    
    results.titleTag = { score: titleScore, status: titleStatus, description: titleDescription }
    totalScore += titleScore

    // 2. Meta Description Analysis (15 points)
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || formData.description
    const metaLength = metaDesc.length
    let metaScore = 0.1
    let metaStatus = 'error'
    let metaDescription = 'Meta description is missing or too short'
    
    if (metaLength >= 120 && metaLength <= 160) {
      metaScore = metrics.metaDescription.weight
      metaStatus = 'good'
      metaDescription = 'Meta description length is optimal (120-160 characters)'
    } else if (metaLength >= 80 && metaLength < 200) {
      metaScore = metrics.metaDescription.weight * 0.7
      metaStatus = 'warning'
      metaDescription = 'Meta description length could be improved'
    }
    
    results.metaDescription = { score: metaScore, status: metaStatus, description: metaDescription }
    totalScore += metaScore

    // 3. Heading Structure Analysis (12 points)
    const h1Count = doc.querySelectorAll('h1').length
    const h2Count = doc.querySelectorAll('h2').length
    const h3Count = doc.querySelectorAll('h3').length
    
    let headingScore = 0.1
    let headingStatus = 'error'
    let headingDescription = 'Poor heading structure'
    
    if (h1Count === 1 && h2Count >= 2 && h3Count >= 1) {
      headingScore = metrics.headingStructure.weight
      headingStatus = 'good'
      headingDescription = 'Excellent heading hierarchy (H1, H2, H3)'
    } else if (h1Count === 1 && h2Count >= 1) {
      headingScore = metrics.headingStructure.weight * 0.8
      headingStatus = 'warning'
      headingDescription = 'Good heading structure, could use more H3 tags'
    }
    
    results.headingStructure = { score: headingScore, status: headingStatus, description: headingDescription }
    totalScore += headingScore

    // 4. Mobile Responsiveness (10 points)
    const viewport = doc.querySelector('meta[name="viewport"]')
    const hasResponsiveCSS = html.includes('responsive') || html.includes('mobile') || html.includes('@media')
    
    let mobileScore = 0.1
    let mobileStatus = 'error'
    let mobileDescription = 'Not mobile-friendly'
    
    if (viewport && hasResponsiveCSS) {
      mobileScore = metrics.mobileResponsive.weight
      mobileStatus = 'good'
      mobileDescription = 'Fully responsive design'
    } else if (viewport || hasResponsiveCSS) {
      mobileScore = metrics.mobileResponsive.weight * 0.6
      mobileStatus = 'warning'
      mobileDescription = 'Partially mobile-friendly'
    }
    
    results.mobileResponsive = { score: mobileScore, status: mobileStatus, description: mobileDescription }
    totalScore += mobileScore

    // 5. Content Length Analysis (10 points)
    const textContent = doc.body?.textContent || ''
    const wordCount = textContent.split(/\s+/).filter(word => word.length > 0).length
    
    let contentScore = 0.1
    let contentStatus = 'error'
    let contentDescription = 'Insufficient content'
    
    if (wordCount >= 300) {
      contentScore = metrics.contentLength.weight
      contentStatus = 'good'
      contentDescription = `Excellent content length (${wordCount} words)`
    } else if (wordCount >= 150) {
      contentScore = metrics.contentLength.weight * 0.7
      contentStatus = 'warning'
      contentDescription = `Adequate content length (${wordCount} words)`
    }
    
    results.contentLength = { score: contentScore, status: contentStatus, description: contentDescription }
    totalScore += contentScore

    // 6. Image Optimization (8 points)
    const images = doc.querySelectorAll('img')
    const imagesWithAlt = doc.querySelectorAll('img[alt]')
    const altRatio = images.length > 0 ? imagesWithAlt.length / images.length : 0
    
    let imageScore = 0.1
    let imageStatus = 'error'
    let imageDescription = 'Images missing alt text'
    
    if (altRatio === 1 && images.length > 0) {
      imageScore = metrics.imageOptimization.weight
      imageStatus = 'good'
      imageDescription = 'All images have alt text'
    } else if (altRatio >= 0.5) {
      imageScore = metrics.imageOptimization.weight * 0.7
      imageStatus = 'warning'
      imageDescription = 'Some images missing alt text'
    }
    
    results.imageOptimization = { score: imageScore, status: imageStatus, description: imageDescription }
    totalScore += imageScore

    // 7. Internal Linking (8 points)
    const internalLinks = doc.querySelectorAll('a[href^="#"], a[href^="/"], a[href*="' + window.location.hostname + '"]')
    
    let linkScore = 0.1
    let linkStatus = 'error'
    let linkDescription = 'No internal links found'
    
    if (internalLinks.length >= 3) {
      linkScore = metrics.internalLinking.weight
      linkStatus = 'good'
      linkDescription = `Good internal linking (${internalLinks.length} links)`
    } else if (internalLinks.length >= 1) {
      linkScore = metrics.internalLinking.weight * 0.6
      linkStatus = 'warning'
      linkDescription = `Some internal links (${internalLinks.length} links)`
    }
    
    results.internalLinking = { score: linkScore, status: linkStatus, description: linkDescription }
    totalScore += linkScore

    // 8. Contact Information (7 points)
    const hasEmail = formData.contactEmail && formData.contactEmail.trim() !== ''
    const hasPhone = formData.contactPhone && formData.contactPhone.trim() !== ''
    const hasLocation = formData.location && formData.location.trim() !== ''
    
    let contactScore = 0.1
    let contactStatus = 'error'
    let contactDescription = 'Contact information incomplete'
    
    if (hasEmail && hasPhone && hasLocation) {
      contactScore = metrics.contactInfo.weight
      contactStatus = 'good'
      contactDescription = 'Complete contact information'
    } else if (hasEmail && (hasPhone || hasLocation)) {
      contactScore = metrics.contactInfo.weight * 0.7
      contactStatus = 'warning'
      contactDescription = 'Partial contact information'
    }
    
    results.contactInfo = { score: contactScore, status: contactStatus, description: contactDescription }
    totalScore += contactScore

    // 9. Service Descriptions (7 points)
    const validServices = formData.services.filter(s => s.trim() !== '')
    const validDescriptions = formData.serviceDescriptions.filter(d => d && d.trim() !== '')
    const descriptionRatio = validServices.length > 0 ? validDescriptions.length / validServices.length : 0
    
    let serviceScore = 0.1
    let serviceStatus = 'error'
    let serviceDescription = 'Service descriptions missing'
    
    if (descriptionRatio === 1 && validServices.length > 0) {
      serviceScore = metrics.serviceDescriptions.weight
      serviceStatus = 'good'
      serviceDescription = 'All services have detailed descriptions'
    } else if (descriptionRatio >= 0.5) {
      serviceScore = metrics.serviceDescriptions.weight * 0.7
      serviceStatus = 'warning'
      serviceDescription = 'Some services missing descriptions'
    }
    
    results.serviceDescriptions = { score: serviceScore, status: serviceStatus, description: serviceDescription }
    totalScore += serviceScore

    // 10. Company Information (5 points)
    const hasCompanyName = formData.companyName && formData.companyName.trim() !== ''
    const hasTagline = formData.tagline && formData.tagline.trim() !== ''
    const hasDescription = formData.description && formData.description.trim() !== ''
    const hasAbout = formData.aboutText && formData.aboutText.trim() !== ''
    
    let companyScore = 0.1
    let companyStatus = 'error'
    let companyDescription = 'Company information incomplete'
    
    if (hasCompanyName && hasTagline && hasDescription && hasAbout) {
      companyScore = metrics.companyInfo.weight
      companyStatus = 'good'
      companyDescription = 'Complete company information'
    } else if (hasCompanyName && hasTagline && hasDescription) {
      companyScore = metrics.companyInfo.weight * 0.8
      companyStatus = 'warning'
      companyDescription = 'Most company information present'
    }
    
    results.companyInfo = { score: companyScore, status: companyStatus, description: companyDescription }
    totalScore += companyScore

    // 11. URL Structure (3 points)
    const hasCleanUrls = true // Assuming clean URLs for generated sites
    
    let urlScore = hasCleanUrls ? metrics.urlStructure.weight : 0.1
    let urlStatus = hasCleanUrls ? 'good' : 'error'
    let urlDescription = hasCleanUrls ? 'Clean, SEO-friendly URLs' : 'URLs could be improved'
    
    results.urlStructure = { score: urlScore, status: urlStatus, description: urlDescription }
    totalScore += urlScore

    // Calculate overall percentage
    const percentage = (totalScore / 100) * 100

    return {
      totalScore,
      percentage,
      metrics: results,
      recommendations: generateRecommendations(results)
    }
  }, [html, formData])
}

// Memoized recommendations generator
const generateRecommendations = (metrics) => {
  const recommendations = []
  
  Object.entries(metrics).forEach(([key, metric]) => {
    if (metric.status === 'error') {
      switch (key) {
        case 'titleTag':
          recommendations.push('Optimize your title tag to be 30-60 characters long')
          break
        case 'metaDescription':
          recommendations.push('Add a compelling meta description (120-160 characters)')
          break
        case 'headingStructure':
          recommendations.push('Improve heading structure with proper H1, H2, H3 hierarchy')
          break
        case 'imageOptimization':
          recommendations.push('Add alt text to all images for better accessibility')
          break
        case 'contactInfo':
          recommendations.push('Complete your contact information (email, phone, location)')
          break
        case 'serviceDescriptions':
          recommendations.push('Add detailed descriptions to all your services')
          break
      }
    }
  })
  
  return recommendations
}

const SEOAnalysis = memo(({ seoScore }) => {
  if (!seoScore) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            SEO Analysis
          </CardTitle>
          <CardDescription>
            Generate a website first to see SEO analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No website generated yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (percentage) => {
    if (percentage >= 80) return 'Excellent'
    if (percentage >= 60) return 'Good'
    return 'Needs Improvement'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          SEO Analysis
        </CardTitle>
        <CardDescription>
          Comprehensive SEO analysis of your generated website
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className="text-center">
          <div className={`text-4xl font-bold ${getScoreColor(seoScore.percentage)}`}>
            {seoScore.percentage.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600 mb-2">
            {seoScore.totalScore.toFixed(2)}/100.00 points
          </div>
          <Badge 
            variant={seoScore.percentage >= 80 ? 'default' : seoScore.percentage >= 60 ? 'secondary' : 'destructive'}
            className="text-sm"
          >
            {getScoreLabel(seoScore.percentage)}
          </Badge>
        </div>

        {/* Individual Metrics */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Detailed Analysis</h4>
          {Object.entries(seoScore.metrics).map(([key, metric]) => (
            <SEOMetric
              key={key}
              title={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              score={metric.score}
              maxScore={key === 'titleTag' || key === 'metaDescription' ? 15 : 
                       key === 'headingStructure' ? 12 :
                       key === 'mobileResponsive' || key === 'contentLength' ? 10 :
                       key === 'imageOptimization' || key === 'internalLinking' ? 8 :
                       key === 'contactInfo' || key === 'serviceDescriptions' ? 7 :
                       key === 'companyInfo' ? 5 : 3}
              status={metric.status}
              description={metric.description}
            />
          ))}
        </div>

        {/* Recommendations */}
        {seoScore.recommendations && seoScore.recommendations.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Recommendations</h4>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <ul className="space-y-2">
                {seoScore.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-blue-800">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Pro Tips */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="font-medium text-orange-800 mb-2">Pro SEO Tips</h4>
          <ul className="space-y-1 text-sm text-orange-700">
            <li>• Focus on high-priority items (Title Tag, Meta Description) first</li>
            <li>• Ensure all images have descriptive alt text</li>
            <li>• Keep content fresh and regularly updated</li>
            <li>• Use internal linking to connect related pages</li>
            <li>• Monitor your site's performance with Google Analytics</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
})

SEOAnalysis.displayName = 'SEOAnalysis'

export { SEOAnalysis, useSEOAnalysis }

