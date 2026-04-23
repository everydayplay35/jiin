/**
 * Real-time stock quote via Finnhub.
 * Usage: GET /api/live/quote?symbol=AAPL
 *
 * Finnhub free plan: 60 calls/min, real-time US stock prices.
 * Get API key at https://finnhub.io/register and set FINNHUB_API_KEY env var.
 */
export const dynamic = 'force-dynamic';

type FinnhubQuote = {
  c: number; // current price
  d: number; // change
  dp: number; // percent change
  h: number; // high of the day
  l: number; // low of the day
  o: number; // open of the day
  pc: number; // previous close
  t: number; // timestamp (seconds)
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol')?.toUpperCase().trim();

  if (!symbol) {
    return Response.json({ error: 'symbol query param required' }, { status: 400 });
  }

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'FINNHUB_API_KEY not configured on server' },
      { status: 503 },
    );
  }

  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${apiKey}`;
    const res = await fetch(url, {
      // Cache for 5 seconds at the edge to smooth bursty traffic while
      // keeping the feel "near real-time".
      next: { revalidate: 5 },
    });

    if (!res.ok) {
      return Response.json(
        { error: `Finnhub returned ${res.status}` },
        { status: 502 },
      );
    }

    const data = (await res.json()) as FinnhubQuote;

    // Finnhub returns all zeros for unknown symbols — surface that as 404.
    if (!data || (data.c === 0 && data.pc === 0)) {
      return Response.json({ error: `no quote for ${symbol}` }, { status: 404 });
    }

    return Response.json({
      symbol,
      price: data.c,
      change: data.d,
      changePercent: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: data.t * 1000, // ms
      source: 'finnhub',
    });
  } catch (err) {
    return Response.json(
      { error: 'upstream fetch failed', detail: String(err) },
      { status: 502 },
    );
  }
}
