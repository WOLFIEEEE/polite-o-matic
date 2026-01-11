# Polite-o-Matic

**Rewrite text to be more polite or more direct - 100% free, local AI**

A Chrome extension that helps you communicate better by rewriting text to be more polite (adds softeners, removes harsh language) or more direct (removes unnecessary politeness, gets to the point). Perfect for emails, messages, and professional communication. All processing happens locally in your browser using AI - no data is sent to external servers.

## Features

- ✅ **Two Modes** - Make text more polite OR more direct
- ✅ **Intensity Control** - Subtle, medium, or strong adjustments
- ✅ **Conflict-Safe Mode** - Removes blame and adds softeners automatically
- ✅ **Tone Analysis** - Automatically suggests the best mode for your text
- ✅ **Preview Before Replace** - See changes side-by-side before applying
- ✅ **Editable Preview** - Edit the rewritten text before replacing
- ✅ **Text Selection** - Select text on any page and rewrite instantly
- ✅ **Manual Rewrite** - Paste text in popup for rewriting
- ✅ **Rewrite History** - Save and review past rewrites
- ✅ **AI-Powered** - Uses local AI for natural rewriting
- ✅ **Pattern Fallback** - Works even when AI model isn't loaded
- ✅ **100% Free** - No subscriptions, no limits, no payments
- ✅ **Privacy-First** - All processing happens locally

## Installation

### From Source

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist/` folder

## Usage

### Text Selection Rewriting

1. Select any text on a webpage
2. Mode selector appears automatically
3. Choose "More Polite" or "More Direct"
4. Preview the rewritten text side-by-side
5. Edit if needed, then replace or copy

### Manual Rewrite

1. Click the extension icon
2. Paste text you want to rewrite
3. Select mode (Polite or Direct)
4. Adjust intensity slider (Subtle/Medium/Strong)
5. Enable conflict-safe mode if needed
6. Click "Rewrite"
7. View result, edit if needed, then copy or replace

### Conflict-Safe Mode

When enabled, the extension:
- Removes blame-y phrases ("you did", "your fault")
- Adds softeners ("I understand", "I see", "it seems")
- Makes text more diplomatic and less confrontational
- Perfect for difficult conversations or feedback

## Intensity Levels

- **Subtle** - Minor adjustments, preserves most of original tone
- **Medium** - Balanced changes, noticeable but natural
- **Strong** - Significant transformation, maximum politeness or directness

## When to Use Each Mode

### More Polite
- Professional emails
- Customer service responses
- Feedback or criticism
- Requests or asks
- Difficult conversations
- When you need to soften your message

### More Direct
- Internal team communication
- When politeness is excessive
- Time-sensitive messages
- Clear instructions
- When you need to be straightforward
- Removing unnecessary fluff

## Settings

Access settings by clicking the extension icon and selecting "Settings" or right-clicking the icon and choosing "Options".

### Available Settings

- **Auto-show selector** - Automatically show mode selector on text selection
- **Use AI** - Enable AI-powered rewriting (recommended)
- **Default mode** - Set default to Polite or Direct
- **Default intensity** - Set default intensity level
- **Conflict-safe mode** - Enable by default for polite mode
- **Preview before replace** - Show preview overlay before replacing text
- **Save history** - Enable/disable rewrite history
- **Maximum history items** - Limit stored rewrites (10-500)

## Examples

### Making Text More Polite

**Original:**
> "You need to fix this immediately. This is wrong."

**Rewritten (Polite, Medium):**
> "Could you please fix this when possible? This might not be correct."

**Rewritten (Polite, Strong, Conflict-Safe):**
> "I understand there might be an issue. Perhaps we could address this together? It seems this might need some adjustment."

### Making Text More Direct

**Original:**
> "I wonder if it would be possible for you to maybe look at this when you have a chance, if it's not too much trouble?"

**Rewritten (Direct, Medium):**
> "Please review this when you have a chance."

**Rewritten (Direct, Strong):**
> "Please review this."

## Development

```bash
# Install dependencies
npm install

# Development build with watch
npm run dev

# Production build
npm run build

# Run tests
npm test
```

## Privacy

- **100% Local Processing** - All rewriting happens in your browser
- **No Data Collection** - No analytics, no tracking
- **No External Servers** - Everything runs locally
- **No API Calls** - No data sent to external services
- **Local Storage Only** - Your rewrites stay on your device
- **Optional AI** - AI model downloads and runs locally, never sends data

## Technical Details

- **Manifest V3** - Modern Chrome extension format
- **Transformers.js** - Local AI model for text rewriting (Xenova/gpt2)
- **Pattern-Based Fallback** - Rule-based transformations when AI unavailable
- **Tone Analyzer** - Detects if text is already polite/direct
- **Webpack** - Module bundling

## How It Works

1. **Text Analysis** - Analyzes text to detect current tone (polite/direct/neutral)
2. **Mode Suggestion** - Suggests appropriate mode based on analysis
3. **Rewriting** - Uses AI or pattern matching to transform text
4. **Preview** - Shows original vs rewritten side-by-side
5. **Application** - Replaces text or copies to clipboard

## Troubleshooting

### Rewriting Not Working

- Ensure text selection is at least 3 characters
- Try manual paste in the popup if auto-detection fails
- Check that AI is enabled in settings (or use pattern fallback)
- For best results, select complete sentences or paragraphs

### AI Model Not Loading

- First-time use requires downloading ~115MB model
- Check internet connection for initial download
- Model is cached locally after first download
- Extension works with pattern-based rewriting if AI unavailable

### Results Not Satisfactory

- Try different intensity levels (subtle/medium/strong)
- Enable conflict-safe mode for difficult conversations
- Edit the preview before replacing
- Use manual rewrite for more control

## Tips for Best Results

- **Select complete thoughts** - Full sentences work better than fragments
- **Context matters** - The extension considers surrounding text
- **Edit when needed** - Preview is editable for fine-tuning
- **Use conflict-safe** - Essential for sensitive communications
- **Adjust intensity** - Start with medium, adjust as needed

## License

MIT License - See LICENSE file for details

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Made with ❤️ for better communication**

