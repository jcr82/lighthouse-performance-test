import { launch } from 'chrome-launcher';

// Configuration
const TARGET_URL = 'https://ownyourfuture.vanguard.com/en/home/publogin';
const MEDALLIA_PATTERNS = [
  '*://resources.digital-cloud.medallia.com/*',
  '*://nebula-cdn.kampyle.com/*'
];

async function testMedallia(url, blockMedallia = false) {
  // Dynamic import for Lighthouse (ESM module)
  const lighthouse = (await import('lighthouse')).default;

  const chrome = await launch({
    chromeFlags: ['--headless'],
  });

  const options = {
    logLevel: 'info',
    output: 'json',
    onlyCategories: ['performance'],
    port: chrome.port,
  };

  if (blockMedallia) {
    options.blockedUrlPatterns = MEDALLIA_PATTERNS;
  }

  const runnerResult = await lighthouse(url, options);

  // Extract key metrics
  const { lhr } = runnerResult;
  const metrics = lhr.audits.metrics.details.items[0];

  // Debug: Check if performance score exists
  const performanceScore = lhr.categories?.performance?.score;
  if (performanceScore === null || performanceScore === undefined) {
    console.warn('⚠️ Warning: Performance score is null or undefined');
    console.warn('Category data:', JSON.stringify(lhr.categories.performance, null, 2));
  }

  const results = {
    firstContentfulPaint: metrics.firstContentfulPaint,
    largestContentfulPaint: metrics.largestContentfulPaint,
    totalBlockingTime: metrics.totalBlockingTime,
    speedIndex: metrics.speedIndex,
    performanceScore: (performanceScore ?? 0) * 100,
  };

  await chrome.kill();
  return results;
}

async function runComparison() {
  console.log('🚀 Starting Lighthouse Performance Tests\n');
  console.log(`Testing URL: ${TARGET_URL}\n`);
  console.log('=' .repeat(70));

  // Test without blocking Medallia
  console.log('\n📊 Test 1: WITHOUT Medallia blocking');
  console.log('-'.repeat(70));
  const withoutBlocking = await testMedallia(TARGET_URL, false);
  console.log('Performance Score:', withoutBlocking.performanceScore.toFixed(1));
  console.log('First Contentful Paint (FCP):', withoutBlocking.firstContentfulPaint, 'ms');
  console.log('Largest Contentful Paint (LCP):', withoutBlocking.largestContentfulPaint, 'ms');
  console.log('Total Blocking Time (TBT):', withoutBlocking.totalBlockingTime, 'ms');
  console.log('Speed Index:', withoutBlocking.speedIndex, 'ms');

  // Test with blocking Medallia
  console.log('\n📊 Test 2: WITH Medallia blocking');
  console.log('-'.repeat(70));
  const withBlocking = await testMedallia(TARGET_URL, true);
  console.log('Performance Score:', withBlocking.performanceScore.toFixed(1));
  console.log('First Contentful Paint (FCP):', withBlocking.firstContentfulPaint, 'ms');
  console.log('Largest Contentful Paint (LCP):', withBlocking.largestContentfulPaint, 'ms');
  console.log('Total Blocking Time (TBT):', withBlocking.totalBlockingTime, 'ms');
  console.log('Speed Index:', withBlocking.speedIndex, 'ms');

  // Calculate improvements
  console.log('\n📈 Impact Analysis (Improvement with Medallia blocked)');
  console.log('='.repeat(70));

  const fcpImprovement = ((withoutBlocking.firstContentfulPaint - withBlocking.firstContentfulPaint) / withoutBlocking.firstContentfulPaint * 100);
  const lcpImprovement = ((withoutBlocking.largestContentfulPaint - withBlocking.largestContentfulPaint) / withoutBlocking.largestContentfulPaint * 100);
  const tbtImprovement = ((withoutBlocking.totalBlockingTime - withBlocking.totalBlockingTime) / withoutBlocking.totalBlockingTime * 100);
  const speedIndexImprovement = ((withoutBlocking.speedIndex - withBlocking.speedIndex) / withoutBlocking.speedIndex * 100);
  const scoreImprovement = withBlocking.performanceScore - withoutBlocking.performanceScore;

  console.log(`Performance Score: ${scoreImprovement > 0 ? '+' : ''}${scoreImprovement.toFixed(1)} points`);
  console.log(`FCP: ${fcpImprovement > 0 ? '' : '+'}${Math.abs(fcpImprovement).toFixed(1)}% ${fcpImprovement > 0 ? 'faster' : 'slower'}`);
  console.log(`LCP: ${lcpImprovement > 0 ? '' : '+'}${Math.abs(lcpImprovement).toFixed(1)}% ${lcpImprovement > 0 ? 'faster' : 'slower'}`);
  console.log(`TBT: ${tbtImprovement > 0 ? '' : '+'}${Math.abs(tbtImprovement).toFixed(1)}% ${tbtImprovement > 0 ? 'reduced' : 'increased'}`);
  console.log(`Speed Index: ${speedIndexImprovement > 0 ? '' : '+'}${Math.abs(speedIndexImprovement).toFixed(1)}% ${speedIndexImprovement > 0 ? 'faster' : 'slower'}`);

  console.log('\n' + '='.repeat(70));
  console.log('✅ Tests completed!\n');
}

// Run the comparison
runComparison().catch(console.error);
