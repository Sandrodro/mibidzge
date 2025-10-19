# Mibidzge - Healthy Habit Nudge Chrome Extension

## Project Overview
Mibidzge is a Chrome extension built with CRXJS that nudges users toward healthy habits by subtly modifying website content. The extension injects gentle reminders about user-selected healthy habits (drinking water, sitting straight, looking into the distance, taking breaks) into web pages they visit.

## Technology Stack
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 7 + CRXJS Plugin
- **Styling**: Tailwind CSS
- **Chrome Extension**: Manifest V3
- **AI Integration**:
  - OpenAI GPT-4o-mini for dynamic text modification
  - OpenAI DALL-E 3 for image generation

## Architecture

### Extension Components
1. **Sidepanel**: Settings UI where users configure their healthy habit preferences
2. **Content Script**: Runs on web pages to modify DOM content (text and images)
3. **Background Service Worker**: Handles API calls and manages state
4. **Storage**: Chrome Storage API for persisting user preferences

### Key Features

#### Text Modification
- **LLM-Powered**: Uses OpenAI GPT-4o-mini to dynamically insert habit reminders
- **Context-Aware**: AI understands sentence structure and inserts reminders naturally
- **Non-destructive**: Original content is always preserved
- **Visual Indicators**: Modified text has subtle color changes
- **Hover Tooltips**: Shows original text on hover
- **No Caching**: Each modification is generated fresh for maximum relevance

#### Image Modification
- **AI Generation**: Uses DALL-E 3 to generate modified images (e.g., politician holding water bottle)
- **Loading States**: Shows animation and darkens image while generating
- **Visual Cues**: Indicates modified images with subtle overlays
- **No Caching**: Images are generated fresh to respect API quotas and storage limits

### Target Websites
1. **Google Workspace** (Gmail, Docs, Chat)
   - Email subjects, document content, chat messages
2. **AI Chat Apps** (ChatGPT, etc.)
   - Message bubbles, conversations
3. **News Websites** (Radiotavisupleba.ge, etc.)
   - Headlines, article paragraphs, bylines

## Project Structure

```
mibidzge/
├── src/
│   ├── background/          # Service worker for API calls
│   │   ├── service-worker.ts
│   │   ├── textModifier.ts  # LLM-based text modification
│   │   └── imageGenerator.ts
│   ├── content/             # Content script (runs on web pages)
│   │   ├── main.tsx
│   │   ├── textModifier.ts
│   │   ├── imageModifier.ts
│   │   ├── domObserver.ts
│   │   └── selectors/       # Site-specific selectors
│   │       ├── google.ts
│   │       ├── chatgpt.ts
│   │       └── news.ts
│   ├── sidepanel/           # Settings UI
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.html
│   ├── components/          # Shared React components
│   │   ├── ModifiedText.tsx
│   │   └── ImageOverlay.tsx
│   ├── utils/               # Utility functions
│   │   ├── storage.ts
│   │   ├── types.ts
│   │   └── constants.ts
│   └── assets/
├── public/
├── manifest.config.ts       # Chrome extension manifest
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── package.json

```

## Storage Schema

```typescript
interface HabitSettings {
  enabled: boolean;
  habitType: 'water' | 'posture' | 'eyes' | 'breaks' | 'custom';
  customText?: string;
  modificationInterval: number; // minutes
  modificationQuota: number;    // max modifications per page
  enableTextModification: boolean;
  enableImageModification: boolean;
}
```

## Text Modification Strategy

1. **Detection**: Mutation observer watches for new DOM content
2. **Selection**: Random/timed selection of text nodes based on settings
3. **LLM Processing**:
   - Send original text and habit subject to OpenAI GPT-4o-mini
   - LLM dynamically inserts habit reminder while preserving original meaning
   - Context-aware insertion ensures natural flow
4. **Highlighting**: Identify and wrap added portions in styled spans
5. **Preservation**: Store original text in data attributes

### Example Transformations
With the LLM approach, transformations are context-aware and natural:
- "Politician ABC devised a new plan" → "Politician ABC, who believes in drinking water, devised a new plan"
- "Did you do the task?" → "Did you do the task and remember to drink water?"
- "The team finished the project" → "The team, while staying hydrated, finished the project"

The LLM ensures grammatically correct and contextually appropriate insertions.

## Image Modification Strategy

1. **Detection**: Identify images on page (avatars, news photos, etc.)
2. **Analysis**: Determine image context (who/what is in the image)
3. **Prompt Generation**: Create DALL-E prompt based on context + habit
4. **Loading State**: Show loading animation and darken original image
5. **Generation**: Call DALL-E API via background script
6. **Replacement**: Swap image src with generated version
7. **Visual Indicator**: Add badge to indicate modification

## API Integration

### OpenAI GPT-4o-mini (Text Modification)
- **Endpoint**: `/v1/chat/completions`
- **Model**: `gpt-4o-mini`
- **Purpose**: Dynamic, context-aware text modification
- **Prompt**: Instructs LLM to insert habit subject while preserving original meaning
- **Temperature**: 0.7 for natural variations
- **Max Tokens**: 500

### OpenAI DALL-E 3 (Image Generation)
- **Endpoint**: `/v1/images/generations`
- **Model**: `dall-e-3`
- **Prompt Template**: "Photo of [subject] [habit-related action], realistic style, professional photo"

Both APIs use a single OpenAI API key stored securely in Chrome storage.

## Development

### Setup
```bash
npm install
npm run dev
```

### Build for Production
```bash
npm run build
```

### Load Extension in Chrome
1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist` folder

## Configuration

### Manifest Permissions
- `storage`: Save user preferences
- `activeTab`: Access current tab content
- `sidePanel`: Settings UI
- `contentSettings`: Modify page content
- `scripting`: Inject content scripts
- Host permissions for target websites

### Content Script Matches
- Google Workspace: `https://mail.google.com/*`, `https://docs.google.com/*`, `https://chat.google.com/*`
- ChatGPT: `https://chat.openai.com/*`, `https://chatgpt.com/*`
- News sites: Can be configured by user

## Privacy & Safety

- **No Data Collection**: All data stays local (Chrome storage)
- **No External Tracking**: No analytics or third-party services except user-configured AI API
- **User Control**: Users can disable/enable at any time
- **Transparent Modifications**: All changes are visually indicated and reversible
- **API Key Security**: OpenAI API keys stored securely in Chrome storage

## Future Enhancements

- [ ] Support for more habits
- [ ] Custom habit creation
- [ ] Statistics tracking (how many reminders seen)
- [ ] Whitelist/blacklist websites
- [ ] Alternative image modification (local image compositing instead of AI)
- [ ] Multiple language support
- [ ] Accessibility improvements (screen reader support)

## Troubleshooting

### Images not generating
- Check API key is valid in settings
- Verify API quota/billing is active
- Check browser console for errors

### Text modifications not appearing
- Ensure extension is enabled in settings
- Check website is in target list
- Verify content script loaded (check console)

### Performance issues
- Reduce modification quota in settings
- Disable image modifications
- Increase modification interval

## Contributing

This is a personal project, but suggestions and bug reports are welcome.

## License

MIT License
