import React, { memo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Plus, Trash2, Upload, X } from 'lucide-react'

// Memoized individual service item to prevent unnecessary re-renders
const ServiceItem = memo(({ 
  index, 
  service, 
  description, 
  image,
  onServiceChange, 
  onDescriptionChange, 
  onImageUpload,
  onRemoveImage,
  onRemoveService,
  canRemove 
}) => {
  const handleServiceChange = useCallback((e) => {
    onServiceChange(index, e.target.value)
  }, [index, onServiceChange])

  const handleDescriptionChange = useCallback((e) => {
    onDescriptionChange(index, e.target.value)
  }, [index, onDescriptionChange])

  const handleImageUpload = useCallback((e) => {
    const file = e.target.files[0]
    if (file) {
      onImageUpload('serviceImages', file, index)
    }
  }, [index, onImageUpload])

  const handleRemoveImage = useCallback(() => {
    onRemoveImage('serviceImages', index)
  }, [index, onRemoveImage])

  const handleRemoveService = useCallback(() => {
    onRemoveService(index)
  }, [index, onRemoveService])

  return (
    <div className="border border-orange-200 rounded-lg p-4 space-y-4 bg-orange-50/50">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-orange-800">Service {index + 1}</h4>
        {canRemove && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRemoveService}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      <div>
        <Label htmlFor={`service-${index}`}>Service Name</Label>
        <Input
          id={`service-${index}`}
          value={service}
          onChange={handleServiceChange}
          placeholder="e.g., Web Development"
        />
      </div>
      
      <div>
        <Label htmlFor={`service-desc-${index}`}>Service Description</Label>
        <Textarea
          id={`service-desc-${index}`}
          value={description}
          onChange={handleDescriptionChange}
          placeholder="Detailed description of this service..."
          className="min-h-[80px]"
        />
      </div>
      
      <div>
        <Label htmlFor={`service-image-${index}`}>Service Image</Label>
        <div className="mt-2">
          {image ? (
            <div className="relative inline-block">
              <img
                src={image.url}
                alt={`Service ${index + 1}`}
                className="w-20 h-20 object-cover rounded-lg border border-orange-200"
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
                id={`service-image-${index}`}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById(`service-image-${index}`).click()}
                className="text-orange-700 border-orange-200 hover:bg-orange-50"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Image
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

ServiceItem.displayName = 'ServiceItem'

const ServicesForm = memo(({ 
  formData, 
  onServiceChange, 
  onServiceDescriptionChange,
  onImageUpload,
  onRemoveImage,
  onAddService,
  onRemoveService 
}) => {
  return (
    <Card className="p-4 sm:p-6">
      <CardHeader className="px-0 pt-0 pb-4">
        <CardTitle className="text-lg sm:text-xl text-orange-800">Services</CardTitle>
        <CardDescription className="text-sm sm:text-base">
          What services does your business offer?
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        {formData.services.map((service, index) => (
          <ServiceItem
            key={index}
            index={index}
            service={service}
            description={formData.serviceDescriptions[index] || ''}
            image={formData.images.serviceImages[index]}
            onServiceChange={onServiceChange}
            onDescriptionChange={onServiceDescriptionChange}
            onImageUpload={onImageUpload}
            onRemoveImage={onRemoveImage}
            onRemoveService={onRemoveService}
            canRemove={formData.services.length > 1}
          />
        ))}
        
        <Button
          type="button"
          variant="outline"
          onClick={onAddService}
          className="w-full text-orange-700 border-orange-200 hover:bg-orange-50"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </CardContent>
    </Card>
  )
})

ServicesForm.displayName = 'ServicesForm'

export default ServicesForm

