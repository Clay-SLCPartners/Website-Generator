import { useState, useCallback, useMemo, useReducer } from 'react'

// Initial state
const initialFormData = {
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
}

// Reducer for complex state management
const formDataReducer = (state, action) => {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return { ...state, [action.field]: action.value }
    
    case 'UPDATE_SERVICE':
      const newServices = [...state.services]
      newServices[action.index] = action.value
      return { ...state, services: newServices }
    
    case 'UPDATE_SERVICE_DESCRIPTION':
      const newDescriptions = [...state.serviceDescriptions]
      newDescriptions[action.index] = action.value
      return { ...state, serviceDescriptions: newDescriptions }
    
    case 'ADD_SERVICE':
      return {
        ...state,
        services: [...state.services, ''],
        serviceDescriptions: [...state.serviceDescriptions, '']
      }
    
    case 'REMOVE_SERVICE':
      if (state.services.length > 1) {
        return {
          ...state,
          services: state.services.filter((_, i) => i !== action.index),
          serviceDescriptions: state.serviceDescriptions.filter((_, i) => i !== action.index),
          images: {
            ...state.images,
            serviceImages: state.images.serviceImages.filter((_, i) => i !== action.index)
          }
        }
      }
      return state
    
    case 'UPDATE_IMAGE':
      const newImages = { ...state.images }
      if (action.imageType === 'serviceImages') {
        const newServiceImages = [...newImages.serviceImages]
        newServiceImages[action.index] = action.imageData
        newImages.serviceImages = newServiceImages
      } else {
        newImages[action.imageType] = action.imageData
      }
      return { ...state, images: newImages }
    
    case 'REMOVE_IMAGE':
      const updatedImages = { ...state.images }
      if (action.imageType === 'serviceImages') {
        const updatedServiceImages = [...updatedImages.serviceImages]
        updatedServiceImages[action.index] = null
        updatedImages.serviceImages = updatedServiceImages
      } else {
        updatedImages[action.imageType] = null
      }
      return { ...state, images: updatedImages }
    
    case 'LOAD_TEMPLATE':
      return { ...action.template }
    
    case 'RESET':
      return initialFormData
    
    default:
      return state
  }
}

export const useWebsiteGenerator = () => {
  const [formData, dispatch] = useReducer(formDataReducer, initialFormData)
  const [generatedHTML, setGeneratedHTML] = useState('')
  const [seoScore, setSeoScore] = useState(null)
  const [uploadedHTML, setUploadedHTML] = useState('')
  
  // Memoized handlers to prevent unnecessary re-renders
  const handleInputChange = useCallback((field, value) => {
    dispatch({ type: 'UPDATE_FIELD', field, value })
  }, [])

  const handleServiceChange = useCallback((index, value) => {
    dispatch({ type: 'UPDATE_SERVICE', index, value })
  }, [])

  const handleServiceDescriptionChange = useCallback((index, value) => {
    dispatch({ type: 'UPDATE_SERVICE_DESCRIPTION', index, value })
  }, [])

  const addService = useCallback(() => {
    dispatch({ type: 'ADD_SERVICE' })
  }, [])

  const removeService = useCallback((index) => {
    dispatch({ type: 'REMOVE_SERVICE', index })
  }, [])

  const handleImageUpload = useCallback((imageType, file, index = null) => {
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageData = {
        file: file,
        url: e.target.result,
        name: file.name
      }
      dispatch({ type: 'UPDATE_IMAGE', imageType, imageData, index })
    }
    reader.readAsDataURL(file)
  }, [])

  const removeImage = useCallback((imageType, index = null) => {
    dispatch({ type: 'REMOVE_IMAGE', imageType, index })
  }, [])

  const loadTemplate = useCallback((template) => {
    dispatch({ type: 'LOAD_TEMPLATE', template })
  }, [])

  const resetForm = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  // Memoized computed values
  const hasValidServices = useMemo(() => {
    return formData.services.some(service => service.trim() !== '')
  }, [formData.services])

  const isFormValid = useMemo(() => {
    return formData.companyName.trim() !== '' && 
           formData.tagline.trim() !== '' && 
           hasValidServices
  }, [formData.companyName, formData.tagline, hasValidServices])

  return {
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
    resetForm,
    isFormValid,
    hasValidServices
  }
}

export default useWebsiteGenerator

