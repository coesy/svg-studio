# SVG Studio

An AI-powered SVG generator that converts natural language descriptions into scalable vector graphics using OpenAI's ChatGPT API. Built with Svelte and Vite for a fast, modern development experience.

## Features

- **Natural Language Input**: Describe what you want to create in plain English
- **Live Preview**: See your SVG rendered in real-time
- **Code Editor**: View and edit the generated SVG code with syntax highlighting
- **Download Support**: Save your creations as SVG files
- **Persistent State**: Your work is automatically saved to localStorage
- **Fallback Mode**: Works offline with predefined test SVGs when API key is unavailable

## Technologies

- **Frontend**: Svelte 4 with Vite 5
- **Syntax Highlighting**: Prism.js
- **AI Integration**: OpenAI ChatGPT API
- **Build Tool**: Vite
- **Styling**: CSS with custom properties

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- OpenAI API key (optional - app works in fallback mode without it)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd svg-studio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your OpenAI API key:
   ```
   VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
   ```
   
   Get your API key from: https://platform.openai.com/api-keys

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Usage

1. **Describe Your SVG**: Enter a natural language description of what you want to create (e.g., "a blue circle with a red border")

2. **Generate**: Click the "Generate SVG" button to create your SVG using AI

3. **Preview & Edit**: View the live preview and optionally edit the generated code

4. **Download**: Save your creation as an SVG file

5. **Test Mode**: Use "Test SVG" for predefined examples when working offline

## Scripts

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Project Structure

```
src/
├── App.svelte              # Main application component
├── main.js                 # Application entry point
├── app.css                 # Global styles
└── lib/
    ├── api/
    │   └── openai.js       # OpenAI API integration
    ├── components/
    │   ├── CodeEditor.svelte     # SVG code editor with syntax highlighting
    │   ├── InputSection.svelte   # Natural language input interface
    │   ├── SplitPane.svelte      # Resizable layout component
    │   └── SvgPreview.svelte     # Live SVG preview and download
    ├── config/
    │   └── prompts.js      # AI prompt configurations
    └── stores/
        └── svgStore.js     # State management with localStorage persistence
```

## Configuration

The application uses environment variables for configuration:

- `VITE_OPENAI_API_KEY`: Your OpenAI API key for generating SVGs

## Features in Detail

### State Management
- Custom localStorage-persisted store pattern
- Automatic save/restore of user input and generated SVGs
- Debounced auto-save during code editing

### Fallback Mode
- Gracefully degrades when OpenAI API key is missing or invalid
- Provides predefined test SVGs for development and demo purposes
- Automatic fallback detection and user notification

### Code Editor
- Toggleable edit mode (read-only with syntax highlighting / editable textarea)
- Prism.js syntax highlighting for SVG/XML
- Real-time preview updates during editing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test your changes locally
5. Submit a pull request

## License

MIT License - see the LICENSE file for details

## Keywords

SVG, AI, OpenAI, Generator, Design, Svelte, Web Development, Vector Graphics