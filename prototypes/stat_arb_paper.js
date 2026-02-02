const ccxt = require('ccxt');
const fs = require('fs');
const { exec } = require('child_process');

const STATE_FILE = 'paper_portfolio.json';
const CHAT_ID = '6871397687'; // Rishab's ID

// Strategy Params
const PAIR_A = 'BTC/USDT';
const PAIR_B = 'ETH/USDT';
const TIMEFRAME = '4h';
const WINDOW = 20;
const ENTRY_Z = 2.0;
const EXIT_Z = 0.0;
const STOP_LOSS_Z = 4.0;
const TRADE_SIZE = 5000; // $ per side

function sendTelegram(msg) {
    console.log(`📨 Sending Telegram: ${msg}`);
    // Use clawdbot CLI to send message
    const cmd = `clawdbot message send --channel telegram --target "${CHAT_ID}" --message "🐼 *Algo Alert:* ${msg}"`;
    exec(cmd, (error, stdout, stderr) => {
        if (error) console.error(`Failed to send telegram: ${error.message}`);
    });
}

async function run() {
    // 1. Load State
    let state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    console.log("💼 Portfolio Loaded. Equity:", state.cash);

    const exchange = new ccxt.binance();

    try {
        // 2. Fetch Data (4h candles)
        // We need enough candles for the window (20) + current
        const limit = 30; 
        const [ohlcvA, ohlcvB] = await Promise.all([
            exchange.fetchOHLCV(PAIR_A, TIMEFRAME, undefined, limit),
            exchange.fetchOHLCV(PAIR_B, TIMEFRAME, undefined, limit)
        ]);

        // Get closing prices
        // Note: The LAST candle in the array is usually the "Open/Current" one.
        // For Z-Score calculation, we should use the 'closed' candles for statistics,
        // but compare against the 'current' price for the signal.
        
        const closesA = ohlcvA.map(c => c[4]);
        const closesB = ohlcvB.map(c => c[4]);
        
        // Helper to get prices excluding the last (live) one
        const closedA = closesA.slice(0, -1);
        const closedB = closesB.slice(0, -1);
        
        // Current Live Prices (Last in array)
        const currentPriceA = closesA[closesA.length - 1];
        const currentPriceB = closesB[closesB.length - 1];
        const currentRatio = currentPriceA / currentPriceB;

        // 3. Calculate Stats on CLOSED candles
        // We take the last 'WINDOW' closed candles
        const windowA = closedA.slice(-WINDOW);
        const windowB = closedB.slice(-WINDOW);
        
        if (windowA.length < WINDOW) {
            console.log("Not enough data.");
            return;
        }

        const ratios = windowA.map((p, i) => p / windowB[i]);
        const mean = ratios.reduce((a, b) => a + b, 0) / WINDOW;
        const variance = ratios.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / WINDOW;
        const stdDev = Math.sqrt(variance);

        const zScore = (currentRatio - mean) / stdDev;
        
        console.log(`📊 Stats: Mean=${mean.toFixed(4)}, Std=${stdDev.toFixed(4)}`);
        console.log(`⚡ Live Ratio: ${currentRatio.toFixed(4)}`);
        console.log(`📈 Z-Score: ${zScore.toFixed(2)}`);

        // 4. Logic
        let action = null;
        let msg = "";

        // Check Existing Position
        if (state.positions.LONG) {
            // We are in a trade. Check for Exit or Stop Loss.
            let shouldExit = false;
            let reason = "";

            // Identify Current Position Type
            const isLongA = (state.positions.LONG === PAIR_A);
            
            // Check Mean Reversion (Profit)
            if (isLongA && zScore >= EXIT_Z) { shouldExit = true; reason = "Target Hit (Mean Reversion) 🎯"; }
            if (!isLongA && zScore <= EXIT_Z) { shouldExit = true; reason = "Target Hit (Mean Reversion) 🎯"; }

            // Check Stop Loss (Correlation Break)
            if (isLongA && zScore <= -STOP_LOSS_Z) { shouldExit = true; reason = "Stop Loss (Divergence) 🛑"; }
            if (!isLongA && zScore >= STOP_LOSS_Z) { shouldExit = true; reason = "Stop Loss (Divergence) 🛑"; }

            if (shouldExit) {
                // Execute Exit
                const exitValA = state.positions.sharesA * currentPriceA;
                const exitValB = state.positions.sharesB * currentPriceB;
                
                // PnL Logic:
                // If Long A: Profit = (Exit - Entry)
                // If Short A: Profit = (Entry - Exit)
                let pnl = 0;
                if (isLongA) {
                    pnl += (exitValA - (state.positions.entryPriceA * state.positions.sharesA)); // Long A
                    pnl += ((state.positions.entryPriceB * state.positions.sharesB) - exitValB); // Short B
                } else {
                    pnl += ((state.positions.entryPriceA * state.positions.sharesA) - exitValA); // Short A
                    pnl += (exitValB - (state.positions.entryPriceB * state.positions.sharesB)); // Long B
                }

                state.cash += pnl;
                msg = `${reason}\nClosed ${state.positions.LONG}/${state.positions.SHORT}.\nPnL: $${pnl.toFixed(2)}\nNew Equity: $${state.cash.toFixed(2)}`;
                
                // Clear Position
                state.positions = { LONG: null, SHORT: null, entryPriceA: 0, entryPriceB: 0, sharesA: 0, sharesB: 0 };
                state.history.push({ date: new Date(), type: 'EXIT', pnl: pnl, reason: reason });
                
                sendTelegram(msg);
            }

        } else {
            // No Position. Check for Entry.
            if (zScore > ENTRY_Z) {
                // Ratio High -> Short A, Long B
                console.log("Signal: Short A, Long B");
                state.positions.LONG = PAIR_B;
                state.positions.SHORT = PAIR_A;
                state.positions.entryPriceA = currentPriceA;
                state.positions.entryPriceB = currentPriceB;
                state.positions.sharesA = TRADE_SIZE / currentPriceA;
                state.positions.sharesB = TRADE_SIZE / currentPriceB;
                
                msg = `ENTRY SIGNAL 🟢\nShort ${PAIR_A} / Long ${PAIR_B}\nZ-Score: ${zScore.toFixed(2)}\nEntry Prices: ${currentPriceA} / ${currentPriceB}`;
                state.history.push({ date: new Date(), type: 'ENTRY', pair: 'SHORT_A_LONG_B' });
                sendTelegram(msg);
            } 
            else if (zScore < -ENTRY_Z) {
                // Ratio Low -> Long A, Short B
                console.log("Signal: Long A, Short B");
                state.positions.LONG = PAIR_A;
                state.positions.SHORT = PAIR_B;
                state.positions.entryPriceA = currentPriceA;
                state.positions.entryPriceB = currentPriceB;
                state.positions.sharesA = TRADE_SIZE / currentPriceA;
                state.positions.sharesB = TRADE_SIZE / currentPriceB;

                msg = `ENTRY SIGNAL 🟢\nLong ${PAIR_A} / Short ${PAIR_B}\nZ-Score: ${zScore.toFixed(2)}\nEntry Prices: ${currentPriceA} / ${currentPriceB}`;
                state.history.push({ date: new Date(), type: 'ENTRY', pair: 'LONG_A_SHORT_B' });
                sendTelegram(msg);
            }
        }

        // 5. Save State
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
        console.log("💾 State saved.");

    } catch (e) {
        console.error("Error:", e);
    }
}

// Loop every 1 hour (3600000 ms)
const INTERVAL = 3600000;

async function loop() {
    try {
        console.log(`\n⏰ [${new Date().toISOString()}] Tick...`);
        await run();
    } catch (e) {
        console.error("❌ Critical Error in Loop:", e);
    }
}

console.log("🤖 Algo Bot Started. Polling every 1 hour...");
loop(); // Run once immediately
setInterval(loop, INTERVAL);
