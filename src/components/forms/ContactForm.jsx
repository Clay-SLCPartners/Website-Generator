import React, { memo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'

const ContactForm = memo(({ 
  formData, 
  onInputChange 
}) => {
  return (
    <Card className="p-4 sm:p-6">
      <CardHeader className="px-0 pt-0 pb-4">
        <CardTitle className="text-lg sm:text-xl text-orange-800">Contact Information</CardTitle>
        <CardDescription className="text-sm sm:text-base">
          How can customers reach you?
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 space-y-3 sm:space-y-4">
        <div>
          <Label htmlFor="contactEmail">Email Address</Label>
          <Input
            id="contactEmail"
            type="email"
            value={formData.contactEmail}
            onChange={(e) => onInputChange('contactEmail', e.target.value)}
            placeholder="contact@yourcompany.com"
          />
        </div>
        <div>
          <Label htmlFor="contactPhone">Phone Number</Label>
          <Input
            id="contactPhone"
            type="tel"
            value={formData.contactPhone}
            onChange={(e) => onInputChange('contactPhone', e.target.value)}
            placeholder="(555) 123-4567"
          />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            value={formData.location}
            onChange={(e) => onInputChange('location', e.target.value)}
            placeholder="City, State"
          />
        </div>
        <div>
          <Label htmlFor="aboutText">About Your Business</Label>
          <Textarea
            id="aboutText"
            value={formData.aboutText}
            onChange={(e) => onInputChange('aboutText', e.target.value)}
            placeholder="Tell visitors about your company's story, mission, and values..."
            className="min-h-[100px]"
          />
        </div>
      </CardContent>
    </Card>
  )
})

ContactForm.displayName = 'ContactForm'

export default ContactForm

