import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Wand2, Sparkles, Lightbulb, Zap, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

const PromptEngineerForm = React.memo(({ onPromptGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('')
  const [showExamples, setShowExamples] = useState(false)

  const examplePrompts = [
    {
      category: "Professional Services",
      prompt: "Create a website for Austin Legal Partners, a law firm specializing in business law and estate planning. We're located in downtown Austin, Texas. Our tagline is 'Your Trusted Legal Advisors'. We offer three main services: Business Law (helping startups and corporations with legal compliance), Estate Planning (wills, trusts, and inheritance planning), and Contract Review (reviewing and drafting business contracts). Contact email is info@austinlegalpartners.com, phone is (512) 555-0123. We want a professional, trustworthy design with blue and gray colors."
    },
    {
      category: "Restaurant & Food",
      prompt: "I need a website for Mama Rosa's Italian Kitchen, a family-owned restaurant in San Antonio. Our tagline is 'Authentic Italian Flavors Since 1985'. We serve Traditional Pasta (handmade pasta with family recipes), Wood-Fired Pizza (authentic Neapolitan style pizzas), and Catering Services (for events and parties). Located at 123 River Walk, San Antonio, TX. Contact: orders@mamarosas.com, (210) 555-0456. We want warm, inviting colors like red and gold with a cozy, family atmosphere."
    },
    {
      category: "Technology Startup",
      prompt: "Build a website for CloudSync Pro, a SaaS company that helps businesses sync data across multiple platforms. Tagline: 'Seamless Data Integration for Modern Businesses'. Our services include: API Integration (connecting different software systems), Real-time Sync (instant data synchronization), and Custom Workflows (automated business processes). Based in Dallas, Texas. Contact: hello@cloudsyncpro.com, (214) 555-0789. We want a modern, tech-focused design with blue and white colors."
    },
    {
      category: "Healthcare",
      prompt: "Create a website for Wellness Center of Houston, a holistic health practice. Tagline: 'Your Journey to Complete Wellness'. We offer Massage Therapy (therapeutic and relaxation massages), Acupuncture (traditional Chinese medicine treatments), and Nutrition Counseling (personalized diet and wellness plans). Located in the Heights district of Houston. Contact: appointments@wellnesscenterhou.com, (713) 555-0234. We want calming, natural colors like green and earth tones."
    },
    {
      category: "Creative Agency",
      prompt: "I want a website for Lone Star Creative, a digital marketing agency in Fort Worth. Our tagline is 'Bold Ideas, Texas-Sized Results'. Services: Brand Design (logos, visual identity, brand guidelines), Digital Marketing (social media, SEO, online advertising), and Web Development (custom websites and e-commerce). Contact: projects@lonestarcreative.com, (817) 555-0567. We want a creative, energetic design with orange and black colors that reflects Texas pride."
    }
  ]

  const handlePromptSubmit = useCallback(() => {
    if (!prompt.trim()) return
    onPromptGenerate(prompt.trim())
  }, [prompt, onPromptGenerate])

  const handleExampleClick = useCallback((examplePrompt) => {
    setPrompt(examplePrompt)
    setShowExamples(false)
  }, [])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handlePromptSubmit()
    }
  }, [handlePromptSubmit])

  return (
    <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Wand2 className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <CardTitle className="text-xl text-purple-900 flex items-center gap-2">
              AI Prompt Engineer
              <Sparkles className="h-5 w-5 text-purple-500" />
            </CardTitle>
            <CardDescription className="text-purple-700">
              Describe your business in natural language and let AI create your website instantly
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Alert className="border-purple-200 bg-purple-50">
          <Lightbulb className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-purple-800">
            <strong>Pro Tip:</strong> Include your business name, services, location, contact info, and preferred style/colors for best results.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-purple-900">
              Describe Your Business
            </label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExamples(!showExamples)}
              className="text-purple-600 border-purple-300 hover:bg-purple-50"
            >
              <Lightbulb className="h-4 w-4 mr-1" />
              {showExamples ? 'Hide' : 'Show'} Examples
            </Button>
          </div>
          
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Example: Create a website for Austin Tech Solutions, a software development company specializing in mobile apps and web development. We're located in Austin, Texas. Our tagline is 'Innovation Meets Excellence'. We offer three services: Mobile App Development, Web Development, and Cloud Solutions. Contact email is hello@austintech.com, phone is (512) 555-0123. We want a modern, professional design with blue and orange colors..."
            className="min-h-[120px] resize-none border-purple-200 focus:border-purple-400 focus:ring-purple-400"
            disabled={isGenerating}
          />
          
          <div className="flex items-center justify-between">
            <div className="text-xs text-purple-600">
              Press Ctrl+Enter to generate • {prompt.length} characters
            </div>
            <Button
              onClick={handlePromptSubmit}
              disabled={!prompt.trim() || isGenerating}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate Website
                </>
              )}
            </Button>
          </div>
        </div>

        {showExamples && (
          <div className="space-y-3 pt-4 border-t border-purple-200">
            <h4 className="text-sm font-medium text-purple-900 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Example Prompts
            </h4>
            <div className="grid gap-3">
              {examplePrompts.map((example, index) => (
                <div key={index} className="space-y-2">
                  <Badge variant="outline" className="text-purple-700 border-purple-300">
                    {example.category}
                  </Badge>
                  <div 
                    className="p-3 bg-white rounded-lg border border-purple-200 cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"
                    onClick={() => handleExampleClick(example.prompt)}
                  >
                    <p className="text-sm text-gray-700 line-clamp-3">
                      {example.prompt}
                    </p>
                    <div className="mt-2 text-xs text-purple-600 font-medium">
                      Click to use this example
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>Note:</strong> AI-generated content will populate the form fields below. You can review and edit any details before generating your final website.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
})

PromptEngineerForm.displayName = 'PromptEngineerForm'

export default PromptEngineerForm

