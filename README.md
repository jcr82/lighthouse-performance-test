# Lighthouse Performance Testing

A simple Node.js project to test web page performance using Google Lighthouse, with the ability to compare results with and without blocking Medallia scripts.

## Metrics Captured

This test captures the following performance metrics:

- **Performance Score**: Overall Lighthouse performance score (0-100)
- **First Contentful Paint (FCP)**: Time until the first content is rendered
- **Largest Contentful Paint (LCP)**: Time until the largest content element is rendered
- **Total Blocking Time (TBT)**: Sum of blocking time between FCP and Time to Interactive
- **Speed Index**: How quickly content is visually displayed during page load

## Setup

### 1. Install Node.js Dependencies

```bash
cd lighthouse-performance-test
npm install
```

This will install:
- `lighthouse` - Google's performance auditing tool
- `chrome-launcher` - Launches Chrome for Lighthouse testing

## Configuration

### Change Target URL

Edit [test-performance.js](test-performance.js) and update the `TARGET_URL` constant:

```javascript
const TARGET_URL = 'https://your-website.com';  // Change this to your target URL
```

### Customize Blocked URL Patterns

To block additional scripts or resources, modify the `MEDALLIA_PATTERNS` array:

```javascript
const MEDALLIA_PATTERNS = [
  '*://resources.digital-cloud.medallia.com/*',
  '*://nebula-cdn.kampyle.com/*',
  // Add more patterns here
];
```

## Running the Test

Simply run:

```bash
npm test
```

Or directly:

```bash
node test-performance.js
```

## Understanding Results

The script will run two tests:

1. **Test 1**: WITHOUT blocking Medallia - Shows baseline performance
2. **Test 2**: WITH Medallia blocked - Shows performance without Medallia scripts

### Sample Output

```
🚀 Starting Lighthouse Performance Tests

Testing URL: https://ownyourfuture.vanguard.com/en/home/publogin

======================================================================

📊 Test 1: WITHOUT Medallia blocking
----------------------------------------------------------------------
Performance Score: 85.3
First Contentful Paint (FCP): 1234 ms
Largest Contentful Paint (LCP): 2345 ms
Total Blocking Time (TBT): 456 ms
Speed Index: 1890 ms

📊 Test 2: WITH Medallia blocking
----------------------------------------------------------------------
Performance Score: 92.1
First Contentful Paint (FCP): 1100 ms
Largest Contentful Paint (LCP): 2100 ms
Total Blocking Time (TBT): 350 ms
Speed Index: 1750 ms

📈 Impact Analysis (Improvement with Medallia blocked)
======================================================================
Performance Score: +6.8 points
FCP: 10.9% faster
LCP: 10.4% faster
TBT: 23.2% reduced
Speed Index: 7.4% faster

======================================================================
✅ Tests completed!
```

### Interpreting the Impact Analysis

- **Positive percentages** = Improvement (faster/better)
- **Negative percentages** = Degradation (slower/worse)
- **Performance Score** shows the overall impact on Lighthouse score

## Important Notes

### Test Duration

- Each test takes 30-60 seconds to complete
- Total runtime is typically 1-2 minutes for both tests
- Lighthouse runs multiple passes to ensure accurate results

### Network Conditions

- Tests run with your actual network connection
- For consistent results, run tests under similar network conditions
- Consider using Lighthouse's throttling options for standardized testing

### Chrome Installation

- Requires Chrome/Chromium to be installed
- `chrome-launcher` will automatically find your Chrome installation
- Tests run in headless mode by default

## Troubleshooting

### Chrome not found

If you get an error about Chrome not being found:
- Ensure Chrome or Chromium is installed on your system
- On macOS: Install Chrome from https://www.google.com/chrome/
- On Linux: Install chromium-browser package

### Port already in use

If you get a port conflict error:
- Close any running Chrome instances
- Or modify the port in the code (optional)

### Module not found

Make sure dependencies are installed:
```bash
npm install
```

## Advanced Usage

### Headless vs Headed Mode

To see the browser during tests, modify the chrome launcher flags in [test-performance.js:12](test-performance.js#L12):

```javascript
const chrome = await chromeLauncher.launch({
  chromeFlags: [],  // Remove '--headless' to see the browser
});
```

### Save Full Reports

To save detailed Lighthouse reports, modify the output option in [test-performance.js:16](test-performance.js#L16):

```javascript
const options = {
  logLevel: 'info',
  output: ['json', 'html'],  // Add 'html' to generate HTML reports
  outputPath: './reports/report.html',  // Specify output path
  onlyCategories: ['performance'],
  port: chrome.port,
};
```

### Test Multiple URLs

Create a loop to test multiple URLs:

```javascript
const urls = [
  'https://example1.com',
  'https://example2.com',
];

for (const url of urls) {
  console.log(`Testing ${url}...`);
  const results = await testMedallia(url, false);
  // Process results
}
```

## Additional Resources

- [Lighthouse Documentation](https://github.com/GoogleChrome/lighthouse)
- [Web Performance Metrics](https://web.dev/metrics/)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
