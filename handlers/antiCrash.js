module.exports = client => {
    process.on('unhandledRejection', (reason, p) => {
        console.error(`[antiCrash] :: Unhandled Rejection at: ${new Date().toISOString()}`);
        console.error('Reason:', reason instanceof Error ? reason.stack : reason);
        console.error('Promise:', p);
    });
    process.on("uncaughtException", (err, origin) => {
        console.error(`[antiCrash] :: Uncaught Exception at: ${new Date().toISOString()}`);
        console.error('Error:', err.stack || err);
        console.error('Origin:', origin);
    });
    process.on('uncaughtExceptionMonitor', (err, origin) => {
        console.error(`[antiCrash] :: Uncaught Exception Monitor at: ${new Date().toISOString()}`);
        console.error('Error:', err.stack || err);
        console.error('Origin:', origin);
    });
}
