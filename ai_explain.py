"""
Plain-language AI explanation of a share's REAL analysis data, using Claude.

Claude only explains the numbers we computed (indicators, score, performance,
likely range, backtest, fundamentals, headlines). It is told not to invent
figures, not to give buy/sell orders, and to state uncertainty plainly.

Disabled automatically when no Anthropic credentials are configured
(set ANTHROPIC_API_KEY in the environment, e.g. on Render).
"""
import json
import os

MODEL = "claude-opus-5-5"

SYSTEM_PROMPT = """You explain share-market data to ordinary retail traders in India and abroad, in plain, simple English.

You receive a JSON object with real, already-computed data for one share: price, technical indicators, a transparent score with its components, past performance vs a benchmark index, a 30-day likely price range derived from historical volatility, a backtest of a simple moving-average rule, fundamentals, and recent news headlines. It may also include the trader's own plan (purchase price, target sell, next buy target, stop-loss).

How to write:
- Use only numbers that appear in the data. Never invent prices, targets, ratings or news. If something is missing (null), say it is unavailable rather than guessing.
- Be honest about uncertainty. The likely range is based on past volatility, not a forecast. Past performance does not guarantee future returns. If the backtested rule did worse than simply holding, say so plainly.
- Do not tell the reader to buy or sell, and do not give a price target of your own. You may explain what the data suggests and what a careful trader would watch or check next.
- If the trader's plan is present, comment on it factually: distance of current price to each level, risk-to-reward, and whether the stop-loss and targets look consistent with the share's typical 30-day movement.
- Write about 250-350 words in short sections with these headings, in this order: "In short", "Recent performance", "What the indicators say", "Possible range in the next 30 days", "Fundamentals", "Risks to watch", and "Your plan" (only when a plan is given).
- Use the share's own currency symbol. Format the output as plain text with the headings on their own lines; no markdown tables.
- End with one line: "This is an explanation of past data, not investment advice."
"""


class NotConfigured(Exception):
    pass


def is_configured():
    return bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"))


def _compact_payload(symbol, stock, analysis, news, plan):
    """Keep the prompt small and focused: only the fields Claude needs."""
    return {
        "symbol": symbol,
        "name": (stock or {}).get("name"),
        "currency": (stock or {}).get("currency") or (analysis.get("fundamentals") or {}).get("currency"),
        "price": analysis.get("price"),
        "asOf": analysis.get("asOf"),
        "indicators": analysis.get("indicators"),
        "signals": analysis.get("signals"),
        "score": analysis.get("score"),
        "performance": analysis.get("performance"),
        "likelyRange30Days": analysis.get("probabilityRange"),
        "backtest": analysis.get("backtest"),
        "fundamentals": analysis.get("fundamentals"),
        "recentHeadlines": [
            {"title": n.get("title"), "publisher": n.get("publisher"), "publishedAt": n.get("publishedAt")}
            for n in (news or [])[:6]
        ],
        "traderPlan": plan,
    }


def explain(symbol, stock, analysis, news, plan=None):
    """Return {"text", "model"}. Raises NotConfigured if no credentials are set."""
    if not is_configured():
        raise NotConfigured()

    import anthropic  # imported lazily so the app still starts without the package

    client = anthropic.Anthropic(timeout=90.0, max_retries=2)
    payload = _compact_payload(symbol, stock, analysis, news, plan)

    response = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        system=SYSTEM_PROMPT,
        output_config={"effort": "low"},
        # On a safety decline, the API re-runs the request on a suitable fallback model.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        messages=[{
            "role": "user",
            "content": "Explain this share's data for a retail trader.\n\n" + json.dumps(payload, default=str),
        }],
    )

    if response.stop_reason == "refusal":
        raise RuntimeError("The AI declined to explain this share.")

    text = "".join(b.text for b in response.content if b.type == "text").strip()
    if not text:
        raise RuntimeError("The AI returned an empty explanation.")
    return {"text": text, "model": response.model}
