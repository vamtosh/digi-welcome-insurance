# Voice-Enabled Health Insurance Application

A modern, voice-enabled health insurance onboarding application built with Next.js 15, featuring AI-powered voice interactions, comprehensive medical risk assessment, real-time data verification, and seamless user experience.

## 🚀 Features

### Core Functionality
- **Voice-First Interface**: Natural language voice interactions using OpenAI Whisper for speech-to-text
- **AI-Powered Conversations**: GPT-4 powered intelligent conversation handling for comprehensive form completion
- **Real-time Data Verification**: Integration with multiple data sources (DigiLocker, CKYC, Account Aggregator)
- **Comprehensive Background Checks**: Automated verification of PAN, Aadhaar, CIBIL score, PEP/AML screening, and address validation
- **Medical Risk Assessment**: Advanced health profile analysis including BMI calculation, lifestyle assessment, and risk categorization
- **Progressive Web App**: Modern, responsive design with smooth animations and transitions

### User Journey
1. **Consent Page**: Voice-enabled consent collection with data source transparency and health data protection notice
2. **Data Pull**: Automated data fetching from trusted government and financial sources
3. **Voice Capture**: AI-assisted comprehensive form completion including personal, employment, policy, and medical information
4. **Background Checks**: Real-time verification of identity, financial information, and medical risk assessment
5. **Review & Submit**: Final review with OTP verification for secure submission

### Technical Highlights
- **State Management**: Zustand for efficient client-side state management
- **Voice Processing**: Real-time audio recording with WebRTC and OpenAI Whisper
- **AI Integration**: GPT-4 for intelligent conversation handling and data extraction
- **Modern UI**: Radix UI components with Tailwind CSS for beautiful, accessible interfaces
- **Type Safety**: Full TypeScript implementation with comprehensive type definitions

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - Latest React with concurrent features
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Zustand** - Lightweight state management
- **Lucide React** - Beautiful icon library

### Backend & APIs
- **Next.js API Routes** - Serverless API endpoints
- **OpenAI Whisper** - Speech-to-text transcription
- **OpenAI GPT-4** - Natural language processing
- **WebRTC** - Real-time audio capture
- **Web Speech API** - Text-to-speech synthesis

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **pnpm** - Fast package manager

## 📁 Project Structure

```
voice-onboarding-insurance/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── checks/              # Background verification APIs
│   │   ├── conversation/        # AI conversation handling
│   │   ├── data-sources/        # External data source integrations
│   │   ├── whisper/             # Speech-to-text API
│   │   └── realtime-*/          # Real-time communication
│   ├── capture/                 # Voice form completion page
│   ├── checks/                  # Background verification page
│   ├── consent/                 # Consent collection page
│   ├── pull/                    # Data fetching page
│   ├── review/                  # Final review page
│   ├── success/                 # Success confirmation page
│   └── globals.css              # Global styles
├── components/                   # Reusable UI components
│   ├── ui/                      # Radix UI components
│   └── theme-provider.tsx       # Theme configuration
├── hooks/                       # Custom React hooks
│   ├── use-voice-agent.ts       # Voice interaction logic
│   └── use-mobile.ts            # Mobile detection
├── lib/                         # Utility libraries
│   ├── store.ts                 # Zustand state management
│   ├── audio.ts                 # Audio processing utilities
│   ├── analytics.ts             # Analytics tracking
│   ├── validation.ts            # Form validation
│   └── utils.ts                 # General utilities
└── public/                      # Static assets
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd voice-onboarding-insurance
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### Voice Interaction
1. **Grant microphone permissions** when prompted
2. **Speak naturally** - the AI will understand and extract comprehensive information
3. **Use confirmation phrases** like "ok let us move forward" or "details are correct"
4. **Follow voice prompts** for guided form completion across all categories

### Example Voice Commands
- **Personal Information**: "My name is Rajesh Kumar, I'm male, married, and I work as a software engineer at TechCorp. My annual income is 8 lakhs."
- **Medical Information**: "I'm 175 cm tall, weigh 70 kg, I don't smoke but I drink occasionally. I exercise regularly."
- **Policy Details**: "I want an individual health insurance policy with 5 lakhs sum insured for 1 year."
- **Confirmation**: "Ok let us move forward, the details are correct"
- **Consent**: "I consent to data collection and medical checkup if required"

### Manual Input
- All fields can also be filled manually using the provided input fields
- Voice and manual input work seamlessly together

## 🔧 API Endpoints

### Voice Processing
- `POST /api/whisper` - Speech-to-text transcription
- `POST /api/conversation` - AI conversation processing

### Data Sources
- `GET /api/data-sources/digilocker` - DigiLocker data retrieval
- `GET /api/data-sources/ckyc` - CKYC data retrieval
- `GET /api/data-sources/account-aggregator` - Account Aggregator data

### Background Checks
- `POST /api/checks/pan` - PAN verification
- `POST /api/checks/aadhaar` - Aadhaar verification
- `POST /api/checks/cibil` - CIBIL score check
- `POST /api/checks/pep-aml` - PEP/AML screening
- `POST /api/checks/address` - Address verification
- `POST /api/checks/medical-risk` - Medical risk assessment and BMI calculation

## 🎨 Customization

### Styling
- Modify `app/globals.css` for global styles
- Update Tailwind configuration in `tailwind.config.js`
- Customize component styles in individual component files

### Voice Behavior
- Edit `hooks/use-voice-agent.ts` for voice interaction logic
- Modify conversation prompts in `app/api/conversation/route.ts`
- Adjust audio settings in `lib/audio.ts`

### State Management
- Update data structures in `lib/store.ts` for health insurance fields
- Add new state actions as needed for medical, policy, and employment data
- Modify validation logic in `lib/validation.ts` for health insurance specific validations

### Medical Risk Assessment
- Customize risk calculation algorithms in `app/api/checks/medical-risk/route.ts`
- Adjust BMI categories and risk thresholds
- Modify medical examination requirements based on risk factors

## 🔒 Security & Privacy

- **Data Encryption**: All data transmission uses HTTPS
- **API Security**: OpenAI API keys are server-side only
- **Privacy Compliance**: Follows data protection best practices and HIPAA guidelines for health data
- **Secure Storage**: Sensitive data is not persisted in localStorage
- **Health Data Protection**: Medical information is handled with additional security measures
- **IRDAI Compliance**: Adheres to insurance regulatory guidelines

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
- **Netlify**: Compatible with Next.js static export
- **Railway**: Full-stack deployment support
- **AWS/GCP**: Container-based deployment

## 🧪 Testing

### Manual Testing
- Test voice interactions in different browsers
- Verify data flow through the application
- Check responsive design on various devices

### Browser Compatibility
- Chrome/Chromium (recommended for voice features)
- Firefox (limited voice support)
- Safari (iOS voice features may vary)
- Edge (good voice support)

## 📊 Analytics

The application includes built-in analytics tracking:
- User journey progression
- Voice interaction success rates
- Form completion metrics
- Error tracking and debugging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the code comments
- Open an issue on GitHub
- Contact the development team

## 🔮 Future Enhancements

- **Multi-language Support**: Hindi and other regional languages
- **Advanced AI**: More sophisticated conversation handling for complex medical histories
- **Real-time Collaboration**: Multi-user support for family applications
- **Mobile App**: Native iOS/Android applications with offline capabilities
- **Blockchain Integration**: Decentralized identity verification and health records
- **Advanced Analytics**: Detailed user behavior insights and risk prediction models
- **Integration with Health Devices**: Connect with fitness trackers and health monitoring devices
- **Telemedicine Integration**: Connect with healthcare providers for medical examinations
- **AI-Powered Risk Assessment**: Machine learning models for more accurate risk prediction
- **Digital Health Records**: Integration with electronic health record systems

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
