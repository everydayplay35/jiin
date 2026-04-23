/**
 * Batch real-time quotes. Useful for dashboard tickers.
 * Usage: GET /api/live/quotes?symbols=AAPL,MSFT,GOOGL
 *
 * Up to 20 symbols per request. Fetches are parallel.
 */
export const dynamic = 'force-dynamic';

const MAX_SYMBOLS = 20;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get('symbols') ?? '';
  const symbols = raw
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, MAX_SYMBOLS);

  if (symbols.length === 0) {
    return Response.json({ error: 'symbols query param required' }, { status: 400 });
  }

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'FINNHUB_API_KEY not configured on server' },
      { status: 503 },
    );
  }

  const fetchOne = async (symbol: string) => {
    try {
      const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${apiKey}`;
      const res = await fetch(url, { next: { revalidate: 5 } });
      if (!res.ok) return { symbol, error: `status_${res.status}` };
      const d = await res.json();
      if (!d || (d.c === 0 && d.pc === 0)) return { symbol, error: 'not_found' };
      return {
        symbol,
        price: d.c,
        change: d.d,
        changePercent: d.dp,
        high: d.h,
        low: d.l,
        open: d.o,
        previousClose: d.pc,
        timestamp: d.t * 1000,
      };
    } catch (err) {
      return { symbol, error: String(err) };
    }
  };

  const quotes = await Promise.all(symbols.map(fetchOne));
  return Response.json({ quotes, source: 'finnhub' });
}
