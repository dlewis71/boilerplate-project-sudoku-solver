
try {
    const runner = require('./test-runner');
    console.log('Runner required successfully');
    runner.run();
    console.log('Runner started');
    runner.on('done', (report) => {
        console.log('Runner done:', report.length);
    });
} catch (e) {
    console.error('Error:', e);
}
