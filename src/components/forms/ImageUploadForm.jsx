import React, { memo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Upload, X } from 'lucide-react'

// Memoized individual image upload component
const ImageUploadItem = memo(({ 
  label, 
  imageType, 
  image, 
  onImageUpload, 
  onRemoveImage,
  index = null 
}) => {
  const handleImageUpload = useCallback((e) => {
    const file = e.target.files[0]
    if (file) {
      onImageUpload(imageType, file, index)
    }
  }, [imageType, index, onImageUpload])

  const handleRemoveImage = useCallback(() => {
    onRemoveImage(imageType, index)
  }, [imageType, index, onRemoveImage])

  const inputId = `${imageType}${index !== null ? `-${index}` : ''}`

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="text-sm font-medium text-orange-800">
        {label}
      </Label>
      <div className="mt-2">
        {image ? (
          <div className="relative inline-block">
            <img
              src={image.url}
              alt={label}
              className="w-24 h-24 object-cover rounded-lg border border-orange-200"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 text-white border-red-500 hover:bg-red-600"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              id={inputId}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => document.getElementById(inputId).click()}
              className="text-orange-700 border-orange-200 hover:bg-orange-50"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload {label}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
})

ImageUploadItem.displayName = 'ImageUploadItem'

const ImageUploadForm = memo(({ 
  formData, 
  onImageUpload, 
  onRemoveImage 
}) => {
  return (
    <Card className="p-4 sm:p-6">
      <CardHeader className="px-0 pt-0 pb-4">
        <CardTitle className="text-lg sm:text-xl text-orange-800">Images & Media</CardTitle>
        <CardDescription className="text-sm sm:text-base">
          Upload images to enhance your website
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUploadItem
            label="Company Logo"
            imageType="logo"
            image={formData.images.logo}
            onImageUpload={onImageUpload}
            onRemoveImage={onRemoveImage}
          />
          
          <ImageUploadItem
            label="Hero Image"
            imageType="heroImage"
            image={formData.images.heroImage}
            onImageUpload={onImageUpload}
            onRemoveImage={onRemoveImage}
          />
          
          <ImageUploadItem
            label="About Image"
            imageType="aboutImage"
            image={formData.images.aboutImage}
            onImageUpload={onImageUpload}
            onRemoveImage={onRemoveImage}
          />
          
          <ImageUploadItem
            label="Background Image"
            imageType="backgroundImage"
            image={formData.images.backgroundImage}
            onImageUpload={onImageUpload}
            onRemoveImage={onRemoveImage}
          />
        </div>
        
        <div className="text-xs text-orange-600 bg-orange-50 p-3 rounded-lg">
          <strong>Tip:</strong> For best results, use high-quality images (at least 1200px wide for hero images, 400px for logos). 
          Supported formats: JPG, PNG, WebP.
        </div>
      </CardContent>
    </Card>
  )
})

ImageUploadForm.displayName = 'ImageUploadForm'

export default ImageUploadForm

