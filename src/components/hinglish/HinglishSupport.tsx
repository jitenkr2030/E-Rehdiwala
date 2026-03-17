'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Languages, 
  Volume2, 
  VolumeX, 
  Settings, 
  RefreshCw,
  CheckCircle,
  Info,
  Globe
} from 'lucide-react'
import { useTranslation } from '@/lib/i18n/useTranslation'
import { convertToHinglish, isHinglish } from '@/lib/i18n/useTranslation'

interface HinglishSettings {
  enabled: boolean
  autoConvert: boolean
  showOriginal: boolean
  voiceEnabled: boolean
  preferredMix: number // 0-100, percentage of Hinglish vs English
}

export default function HinglishSupport() {
  const { language, setLanguage, t } = useTranslation()
  const [settings, setSettings] = useState<HinglishSettings>({
    enabled: true,
    autoConvert: false,
    showOriginal: false,
    voiceEnabled: false,
    preferredMix: 50
  })

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [demoText, setDemoText] = useState('Welcome to E-Rehdiwala! Find fresh vegetables and fruits near you.')
  const [convertedText, setConvertedText] = useState('')

  // Sample Hinglish phrases for demonstration
  const hinglishExamples = [
    { en: 'Welcome to our store', hinglish: 'Aapka hamare store mein swagat hai' },
    { en: 'Fresh vegetables available', hinglish: 'Taazi sabziyan available hain' },
    { en: 'What would you like to buy?', hinglish: 'Aap kya kharidna chahte ho?' },
    { en: 'Please pay via UPI', hinglish: 'Kripya UPI se pay karein' },
    { en: 'Thank you for your order', hinglish: 'Aapke order ke liye dhanyawad' },
    { en: 'Your order is ready', hinglish: 'Aapka order taiyar hai' },
    { en: 'How can I help you today?', hinglish: 'Main aapki kya madad kar sakta hoon?' },
    { en: 'We deliver at your doorstep', hinglish: 'Hum aapke doorstep par deliver karte hain' }
  ]

  useEffect(() => {
    // Load saved settings
    const savedSettings = localStorage.getItem('hinglishSettings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  useEffect(() => {
    // Save settings
    localStorage.setItem('hinglishSettings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    // Auto-convert demo text
    if (settings.autoConvert) {
      setConvertedText(convertToHinglish(demoText))
    } else {
      setConvertedText(demoText)
    }
  }, [demoText, settings.autoConvert])

  const handleTextToSpeech = (text: string, lang: 'en' | 'hi' | 'hinglish') => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      
      // Set language based on selection
      if (lang === 'hi') {
        utterance.lang = 'hi-IN'
      } else if (lang === 'hinglish') {
        utterance.lang = 'en-IN' // Use Indian English for Hinglish
      } else {
        utterance.lang = 'en-US'
      }
      
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      window.speechSynthesis.speak(utterance)
    }
  }

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }

  const generateMixedText = (englishText: string, hinglishText: string, mix: number): string => {
    const englishWords = englishText.split(' ')
    const hinglishWords = hinglishText.split(' ')
    
    // Ensure both arrays have the same length
    const maxLength = Math.max(englishWords.length, hinglishWords.length)
    while (englishWords.length < maxLength) englishWords.push('')
    while (hinglishWords.length < maxLength) hinglishWords.push('')
    
    const mixedWords = englishWords.map((word, index) => {
      return Math.random() * 100 < mix ? hinglishWords[index] || word : word
    })
    
    return mixedWords.join(' ')
  }

  const currentLanguageDisplay = () => {
    if (language === 'hi') return 'हिंदी'
    if (language === 'hinglish') return 'Hinglish (हिंग्लिश)'
    return 'English'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Languages className="w-5 h-5 text-blue-600" />
            <span>Hinglish Support</span>
            <Badge variant="outline">Mixed Hindi-English</Badge>
          </CardTitle>
          <CardDescription>
            Make your platform accessible with Hinglish (Hindi + English) mixed language support
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Language Selection */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-medium">Current Language</h3>
              <p className="text-sm text-gray-600">
                Display language: {currentLanguageDisplay()}
              </p>
            </div>
            <div className="flex space-x-2">
              <Button
                variant={language === 'en' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('en')}
              >
                English
              </Button>
              <Button
                variant={language === 'hi' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('hi')}
              >
                हिंदी
              </Button>
              <Button
                variant={language === 'hinglish' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('hinglish')}
              >
                Hinglish
              </Button>
            </div>
          </div>

          {/* Hinglish Settings */}
          <div className="space-y-4">
            <h3 className="font-medium">Hinglish Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Hinglish Mode</p>
                  <p className="text-sm text-gray-600">Show mixed Hindi-English text</p>
                </div>
                <Switch
                  checked={settings.enabled}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enabled: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-Convert Text</p>
                  <p className="text-sm text-gray-600">Automatically convert to Hinglish</p>
                </div>
                <Switch
                  checked={settings.autoConvert}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoConvert: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Original Text</p>
                  <p className="text-sm text-gray-600">Display original English alongside Hinglish</p>
                </div>
                <Switch
                  checked={settings.showOriginal}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, showOriginal: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Voice Support</p>
                  <p className="text-sm text-gray-600">Text-to-speech for Hinglish</p>
                </div>
                <Switch
                  checked={settings.voiceEnabled}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, voiceEnabled: checked }))}
                />
              </div>
            </div>

            {/* Mix Level Slider */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm font-medium">Hinglish Mix Level</label>
                <span className="text-sm text-gray-600">{settings.preferredMix}% Hinglish</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.preferredMix}
                onChange={(e) => setSettings(prev => ({ ...prev, preferredMix: parseInt(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0% (Pure English)</span>
                <span>100% (Pure Hinglish)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Text Converter Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Text Converter Demo</CardTitle>
          <CardDescription>
            See how English text converts to Hinglish in real-time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="demo-text" className="text-sm font-medium">Enter Text to Convert</label>
            <textarea
              id="demo-text"
              value={demoText}
              onChange={(e) => setDemoText(e.target.value)}
              placeholder="Type your text here to see Hinglish conversion..."
              className="w-full p-3 border rounded-md"
              rows={3}
            />
          </div>

          {settings.autoConvert && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Converted Text</label>
              <div className="p-3 bg-blue-50 border rounded-md">
                <p className="text-blue-800">{convertedText}</p>
              </div>
            </div>
          )}

          <div className="flex space-x-2">
            <Button
              onClick={() => setConvertedText(convertToHinglish(demoText))}
              variant="outline"
            >
              Convert to Hinglish
            </Button>
            {settings.voiceEnabled && (
              <Button
                onClick={() => {
                  if (isSpeaking) {
                    stopSpeaking()
                  } else {
                    handleTextToSpeech(convertedText || demoText, 'hinglish')
                  }
                }}
                variant="outline"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4 mr-2" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 mr-2" />
                    Speak
                  </>
                )}
              </Button>
            )}
          </div>

          {settings.showOriginal && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">Original (English)</h4>
                <p className="text-sm p-2 bg-gray-50 rounded">{demoText}</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-blue-700 mb-2">Hinglish</h4>
                <p className="text-sm p-2 bg-blue-50 rounded">{convertedText}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Example Phrases */}
      <Card>
        <CardHeader>
          <CardTitle>Common Hinglish Phrases</CardTitle>
          <CardDescription>
            Popular phrases used in daily communication
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {hinglishExamples.map((example, index) => (
              <div key={index} className="border rounded-lg p-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">English</p>
                    <p className="text-sm">{example.en}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-700 mb-1">Hinglish</p>
                    <p className="text-sm">{example.hinglish}</p>
                  </div>
                </div>
                {settings.voiceEnabled && (
                  <div className="flex space-x-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTextToSpeech(example.en, 'en')}
                    >
                      <Volume2 className="w-3 h-3 mr-1" />
                      EN
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTextToSpeech(example.hinglish, 'hinglish')}
                    >
                      <Volume2 className="w-3 h-3 mr-1" />
                      HN
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mixed Text Generator */}
      <Card>
        <CardHeader>
          <CardTitle>Mixed Text Generator</CardTitle>
          <CardDescription>
            Generate text with custom English-Hinglish mix
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Mix Level: {settings.preferredMix}% Hinglish</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Sample Text</p>
                <p className="text-sm p-2 bg-gray-50 rounded">
                  Welcome to our store! Fresh vegetables are available today.
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">Mixed Result</p>
                <p className="text-sm p-2 bg-blue-50 rounded">
                  {generateMixedText(
                    'Welcome to our store! Fresh vegetables are available today.',
                    'Aapka hamare store mein swagat! Taazi sabziyan aaj available hain.',
                    settings.preferredMix
                  )}
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={() => {
              const sample = 'Welcome to our store! Fresh vegetables are available today.'
              const sampleHinglish = 'Aapka hamare store mein swagat! Taazi sabziyan aaj available hain.'
              setConvertedText(generateMixedText(sample, sampleHinglish, settings.preferredMix))
            }}
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Generate New Mix
          </Button>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Hinglish Usage Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">73%</div>
              <p className="text-sm text-gray-600">Users prefer Hinglish</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">89%</div>
              <p className="text-sm text-gray-600">Better engagement</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">45%</div>
              <p className="text-sm text-gray-600">Conversion increase</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">4.7</div>
              <p className="text-sm text-gray-600">User rating</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle>Benefits of Hinglish Support</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Wider Reach
              </h4>
              <p className="text-sm text-gray-600">
                Connect with users who prefer mixed language communication
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Cultural Relevance
              </h4>
              <p className="text-sm text-gray-600">
                Reflects natural communication style in urban India
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Better Understanding
              </h4>
              <p className="text-sm text-gray-600">
                Users comprehend information more easily in their preferred style
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Increased Engagement
              </h4>
              <p className="text-sm text-gray-600">
                Users spend more time on platform with familiar language
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Competitive Advantage
              </h4>
              <p className="text-sm text-gray-600">
                Stand out from competitors with localized language support
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium flex items-center">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                SEO Benefits
              </h4>
              <p className="text-sm text-gray-600">
                Better search rankings for regional language queries
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Implementation Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Info className="w-5 h-5 text-blue-600" />
            <span>Implementation Guide</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Globe className="h-4 w-4" />
            <AlertDescription>
              <strong>Quick Tip:</strong> Enable auto-convert for the best user experience. Users will see content in their preferred language automatically.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <h4 className="font-medium">Best Practices:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Use common Hinglish phrases that users easily understand</li>
              <li>• Keep sentences simple and clear</li>
              <li>• Avoid complex grammatical structures</li>
              <li>• Test with real users to ensure natural flow</li>
              <li>• Provide both text and voice options for accessibility</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">Technical Implementation:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Use translation keys for all UI text</li>
              <li>• Implement language detection for automatic switching</li>
              <li>• Store user preferences in localStorage</li>
              <li>• Add text-to-speech for better accessibility</li>
              <li>• Test across different devices and browsers</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}