import React, { memo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Palette } from 'lucide-react'

const CustomizationForm = memo(({ 
  formData, 
  onInputChange 
}) => {
  const styleOptions = [
    { value: 'professional', label: 'Professional', description: 'Clean, modern business style' },
    { value: 'vintage', label: 'Vintage', description: 'Classic, elegant design with serif fonts' },
    { value: 'cool', label: 'Cool/Edgy', description: 'Bold, modern design with sharp edges' },
    { value: 'retro', label: 'Retro', description: 'Fun, nostalgic style with vibrant colors' },
    { value: 'minimalist', label: 'Minimalist', description: 'Clean, simple design with minimal elements' },
    { value: 'creative', label: 'Creative', description: 'Artistic, expressive design with unique layouts' }
  ]

  const colorPresets = [
    { name: 'Burnt Orange (Texas)', value: '#BF5700' },
    { name: 'Deep Blue', value: '#1e40af' },
    { name: 'Forest Green', value: '#166534' },
    { name: 'Purple', value: '#8B5CF6' },
    { name: 'Crimson Red', value: '#dc2626' },
    { name: 'Teal', value: '#0891b2' },
    { name: 'Amber', value: '#d97706' },
    { name: 'Slate Gray', value: '#475569' }
  ]

  return (
    <Card className="p-4 sm:p-6">
      <CardHeader className="px-0 pt-0 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-orange-800">
          <Palette className="h-5 w-5" />
          Customization
        </CardTitle>
        <CardDescription className="text-sm sm:text-base">
          Choose your website style and colors
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div>
          <Label htmlFor="style">Website Style</Label>
          <Select value={formData.style} onValueChange={(value) => onInputChange('style', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a style" />
            </SelectTrigger>
            <SelectContent>
              {styleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">{option.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="primaryColor">Primary Color</Label>
          <div className="mt-2 space-y-3">
            <div className="flex items-center gap-2">
              <Input
                id="primaryColor"
                type="color"
                value={formData.primaryColor}
                onChange={(e) => onInputChange('primaryColor', e.target.value)}
                className="w-16 h-10 p-1 border border-orange-200"
              />
              <Input
                type="text"
                value={formData.primaryColor}
                onChange={(e) => onInputChange('primaryColor', e.target.value)}
                placeholder="#BF5700"
                className="flex-1"
              />
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {colorPresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onInputChange('primaryColor', preset.value)}
                  className="group relative h-8 rounded border-2 border-gray-200 hover:border-gray-400 transition-colors"
                  style={{ backgroundColor: preset.value }}
                  title={preset.name}
                >
                  {formData.primaryColor === preset.value && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full border border-gray-300"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
            
            <div className="text-xs text-orange-600">
              Choose from presets above or use the color picker for custom colors
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})

CustomizationForm.displayName = 'CustomizationForm'

export default CustomizationForm

