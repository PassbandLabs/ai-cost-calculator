/* Embedded copy of data/pricing.json for file:// and failed fetches.
   Generated from data/pricing.json. Edit that file, then regenerate this one.
*/
(function (root) {
  root.PASSBAND_PRICING = {
  "updated_at": "2026-12-24",
  "currency": "USD",
  "token_unit": "per_1m_tokens",
  "pro_bundle_usd": 24,
  "notes": "List prices checked 2026-12-24 (Anthropic API and Cursor / Grok Build verified 2026-12-24; other providers checked 2026-12-21). price_monthly_usd is the default used by the calculators. When price_monthly_max_usd is set, the published price is a range and the default is the floor. API rates are USD per 1 million tokens (input / output). Sample monthly API spends are editor defaults, not list prices.",
  "providers": [
    {
      "id": "openai",
      "name": "OpenAI",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "api_source_url": "https://platform.openai.com/docs/pricing",
      "sample_preset_id": "openai-api",
      "sample_monthly_spend_usd": 20,
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "chatgpt-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "No charge." }
        },
        {
          "id": "go",
          "name": "Go",
          "preset_id": "chatgpt-go",
          "price_monthly_usd": 8,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "plus",
          "name": "Plus",
          "preset_id": "chatgpt-plus",
          "price_monthly_usd": 20,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "chatgpt-pro",
          "price_monthly_usd": 100,
          "price_monthly_max_usd": 500,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Published range $100–$500. The calculator starts at $100; edit the price to match the invoice."
          }
        },
        {
          "id": "business",
          "name": "Business",
          "preset_id": "chatgpt-business",
          "price_monthly_usd": 20,
          "price_monthly_max_usd": 25,
          "billing": "monthly",
          "unit": "seat",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Per seat. Published range $20–$25."
          }
        }
      ],
      "api_models": [
        {
          "id": "gpt-6.3-astra",
          "name": "GPT-6.3 Astra",
          "input_per_million_usd": 8,
          "output_per_million_usd": 40
        },
        {
          "id": "gpt-6.2-sol",
          "name": "GPT-6.2 Sol",
          "input_per_million_usd": 2,
          "output_per_million_usd": 10
        },
        {
          "id": "gpt-6-luna",
          "name": "GPT-6 Luna",
          "input_per_million_usd": 0.1,
          "output_per_million_usd": 0.5
        }
      ]
    },
    {
      "id": "anthropic",
      "name": "Anthropic",
      "source_url": "https://www.anthropic.com/pricing",
      "api_source_url": "https://platform.claude.com/docs/en/about-claude/pricing",
      "sample_preset_id": "anthropic-api",
      "sample_monthly_spend_usd": 20,
      "api_rate_note": "Verified 2026-12-24 against platform.claude.com/docs/en/about-claude/pricing. Batch is 50% off input/output. 5m cache write is 1.25x input; 1h cache write is 2x input. Haiku 5.5 prompts >100K bill at 5x the <=100K tier.",
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "claude-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "No charge." }
        },
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "claude-pro",
          "price_monthly_usd": 20,
          "price_annual_monthly_usd": 17,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Includes Claude Code. $17/mo when billed annually."
          }
        },
        {
          "id": "max",
          "name": "Max",
          "preset_id": "claude-max",
          "price_monthly_usd": 100,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Includes Claude Code." }
        },
        {
          "id": "ultra",
          "name": "Ultra",
          "preset_id": "claude-ultra",
          "price_monthly_usd": 200,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Includes Claude Code." }
        },
        {
          "id": "team",
          "name": "Team",
          "preset_id": "claude-team",
          "price_monthly_usd": 20,
          "price_monthly_max_usd": 125,
          "billing": "monthly",
          "unit": "seat",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Per seat. Published range $20–$125."
          }
        }
      ],
      "api_models": [
        {
          "id": "claude-fable-5.2",
          "name": "Claude Fable 5.2",
          "input_per_million_usd": 8,
          "output_per_million_usd": 40,
          "cache_write_5m_per_million_usd": 10,
          "cache_write_1h_per_million_usd": 16,
          "cache_hit_per_million_usd": 0.2,
          "fast_input_per_million_usd": 16,
          "fast_output_per_million_usd": 80,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-opus-5.6",
          "name": "Claude Opus 5.6",
          "input_per_million_usd": 4,
          "output_per_million_usd": 20,
          "cache_write_5m_per_million_usd": 5,
          "cache_write_1h_per_million_usd": 8,
          "cache_hit_per_million_usd": 0.2,
          "fast_input_per_million_usd": 8,
          "fast_output_per_million_usd": 40,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-sonnet-5.6",
          "name": "Claude Sonnet 5.6",
          "input_per_million_usd": 2,
          "output_per_million_usd": 10,
          "cache_write_5m_per_million_usd": 2.5,
          "cache_write_1h_per_million_usd": 4,
          "cache_hit_per_million_usd": 0.1,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-haiku-5.5",
          "name": "Claude Haiku 5.5 (<=100K)",
          "input_per_million_usd": 0.1,
          "output_per_million_usd": 0.5,
          "cache_write_5m_per_million_usd": 0.125,
          "cache_write_1h_per_million_usd": 0.2,
          "cache_hit_per_million_usd": 0.01,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-haiku-5.5-long",
          "name": "Claude Haiku 5.5 (>100K)",
          "input_per_million_usd": 0.5,
          "output_per_million_usd": 2.5,
          "cache_write_5m_per_million_usd": 0.625,
          "cache_write_1h_per_million_usd": 1.0,
          "cache_hit_per_million_usd": 0.05,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-opus-5.5",
          "name": "Claude Opus 5.5",
          "input_per_million_usd": 4,
          "output_per_million_usd": 20,
          "cache_write_5m_per_million_usd": 5,
          "cache_write_1h_per_million_usd": 8,
          "cache_hit_per_million_usd": 0.2,
          "fast_input_per_million_usd": 8,
          "fast_output_per_million_usd": 40,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        },
        {
          "id": "claude-sonnet-5.5",
          "name": "Claude Sonnet 5.5",
          "input_per_million_usd": 2,
          "output_per_million_usd": 10,
          "cache_write_5m_per_million_usd": 2.5,
          "cache_write_1h_per_million_usd": 4,
          "cache_hit_per_million_usd": 0.1,
          "batch_discount": 0.5,
          "verified": true,
          "last_verified": "2026-12-24"
        }
      ]
    },
    {
      "id": "google",
      "name": "Google",
      "source_url": "https://gemini.google/subscriptions/",
      "api_source_url": "https://ai.google.dev/gemini-api/docs/pricing",
      "sample_preset_id": "gemini-api",
      "sample_monthly_spend_usd": 15,
      "plans": [
        {
          "id": "plus",
          "name": "Plus",
          "preset_id": "google-ai-plus",
          "price_monthly_usd": 4.99,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "google-ai-pro",
          "price_monthly_usd": 19.99,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "ultra",
          "name": "Ultra",
          "preset_id": "google-ai-ultra",
          "price_monthly_usd": 99.99,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        }
      ],
      "api_models": [
        {
          "id": "gemini-carbon",
          "name": "Gemini Carbon",
          "input_per_million_usd": 4,
          "output_per_million_usd": 20
        },
        {
          "id": "gemini-neon",
          "name": "Gemini Neon",
          "input_per_million_usd": 3,
          "output_per_million_usd": 15
        },
        {
          "id": "gemini-helium",
          "name": "Gemini Helium",
          "input_per_million_usd": 1.5,
          "output_per_million_usd": 7.5
        },
        {
          "id": "gemini-hydrogen",
          "name": "Gemini Hydrogen",
          "input_per_million_usd": 1.5,
          "output_per_million_usd": 7.5
        }
      ]
    },
    {
      "id": "xai",
      "name": "xAI",
      "source_url": "https://docs.grok.com/x-subscription/pricing",
      "teams_source_url": "https://docs.grok.com/build/agents-window/account/teams/pricing",
      "api_source_url": "https://docs.x.ai/docs/models",
      "consumer_price_monthly_min_usd": 0,
      "consumer_price_monthly_max_usd": 200,
      "sample_preset_id": "xai-api",
      "sample_monthly_spend_usd": 20,
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "x-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "The X Subscription (Grok Build) Free tier." }
        },
        {
          "id": "plus",
          "name": "Plus",
          "preset_id": "x-plus",
          "price_monthly_usd": 8,
          "price_annual_usd": 80,
          "price_annual_monthly_usd": 6.67,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "$8/mo or $80/yr." }
        },
        {
          "id": "premium",
          "name": "Premium",
          "preset_id": "x-premium",
          "price_monthly_usd": 30,
          "price_annual_usd": 300,
          "price_annual_monthly_usd": 25,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "$30/mo or $300/yr. Includes Grok, Grok Build, and X. Third-party models (Claude/GPT/Gemini) bill at API list price from prepaid credit from request #1."
          }
        },
        {
          "id": "super",
          "name": "Super",
          "preset_id": "x-super",
          "price_monthly_usd": 100,
          "price_annual_usd": 1000,
          "price_annual_monthly_usd": 83.33,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "$100/mo or $1,000/yr. Third-party models bill at API list price from prepaid credit from request #1."
          }
        },
        {
          "id": "ultra",
          "name": "Ultra",
          "preset_id": "x-ultra",
          "price_monthly_usd": 200,
          "price_annual_usd": 2000,
          "price_annual_monthly_usd": 166.67,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "$200/mo or $2,000/yr. Third-party models bill at API list price from prepaid credit from request #1."
          }
        },
        {
          "id": "teams-30",
          "name": "Grok Build Teams ($30/seat)",
          "price_monthly_usd": 30,
          "billing": "monthly_only",
          "unit": "seat",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Monthly only ($30/seat/mo). 3P models bill at API list price from prepaid credit + $0.25/MTok on eligible 3P requests."
          }
        },
        {
          "id": "teams-100",
          "name": "Grok Build Teams ($100/seat)",
          "price_monthly_usd": 100,
          "billing": "monthly_only",
          "unit": "seat",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Monthly only ($100/seat/mo). 3P models bill at API list price from prepaid credit + $0.25/MTok on eligible 3P requests."
          }
        },
        {
          "id": "teams-200",
          "name": "Grok Build Teams ($200/seat)",
          "price_monthly_usd": 200,
          "billing": "monthly_only",
          "unit": "seat",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Monthly only ($200/seat/mo). 3P models bill at API list price from prepaid credit + $0.25/MTok on eligible 3P requests."
          }
        }
      ],
      "api_models": [
        {
          "id": "grok-4.7",
          "name": "Grok 4.7",
          "input_per_million_usd": 2,
          "output_per_million_usd": 6
        }
      ]
    },
    {
      "id": "perplexity",
      "name": "Perplexity",
      "source_url": "https://www.perplexity.ai/pro",
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "perplexity-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "No charge." }
        },
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "perplexity-pro",
          "price_monthly_usd": 17,
          "price_annual_monthly_usd": 17,
          "price_annual_usd": 204,
          "billing": "annual",
          "limits": {
            "quota_reset": "Annual",
            "notes": "Verified annual rate: $17 per month ($204 billed yearly)."
          }
        },
        {
          "id": "max",
          "name": "Max",
          "preset_id": "perplexity-max",
          "price_monthly_usd": 167,
          "price_annual_monthly_usd": 167,
          "price_annual_usd": 2004,
          "billing": "annual",
          "limits": {
            "quota_reset": "Annual",
            "notes": "Verified annual rate: $167 per month ($2,004 billed yearly)."
          }
        }
      ],
      "api_models": []
    },
    {
      "id": "github-copilot",
      "name": "GitHub Copilot",
      "source_url": "https://github.com/features/copilot/plans",
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "copilot-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "No charge." }
        },
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "copilot-pro",
          "price_monthly_usd": 10,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "pro-plus",
          "name": "Pro+",
          "preset_id": "copilot-pro-plus",
          "price_monthly_usd": 39,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "max",
          "name": "Max",
          "preset_id": "copilot-max",
          "price_monthly_usd": 100,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        }
      ],
      "api_models": []
    },
    {
      "id": "notion",
      "name": "Notion",
      "source_url": "https://www.notion.com/pricing",
      "plans": [
        {
          "id": "free",
          "name": "Free",
          "preset_id": "notion-free",
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "No charge." }
        },
        {
          "id": "plus",
          "name": "Plus",
          "preset_id": "notion-plus",
          "price_monthly_usd": 10,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        },
        {
          "id": "business",
          "name": "Business",
          "preset_id": "notion-business",
          "price_monthly_usd": 20,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly" }
        }
      ],
      "api_models": []
    },
    {
      "id": "openrouter",
      "name": "OpenRouter",
      "source_url": "https://openrouter.ai/pricing",
      "api_source_url": "https://openrouter.ai/models",
      "sample_preset_id": "openrouter",
      "sample_monthly_spend_usd": 20,
      "plans": [
        {
          "id": "credits",
          "name": "API Credits",
          "preset_id": "openrouter",
          "billing": "usage",
          "limits": {
            "quota_reset": "Usage-based",
            "notes": "Pass-through model rates. The $20 row is a sample spend, not a subscription."
          }
        }
      ],
      "api_models": []
    },
    {
      "id": "cursor",
      "name": "Cursor (Legacy) / Grok Build",
      "source_url": "https://docs.grok.com/x-subscription/pricing",
      "legacy_source_url": "https://cursor.com/pricing",
      "verified": true,
      "last_verified": "2026-12-24",
      "notes": "New self-serve plans are The X Subscription (Grok Build): Free $0, Plus $8/mo ($80/yr), Premium $30/mo ($300/yr), Super $100/mo ($1,000/yr), Ultra $200/mo ($2,000/yr); Teams $30/$100/$200 per seat/mo monthly only. Legacy Cursor plans below are for existing customers only.",
      "plans": [
        {
          "id": "hobby-legacy",
          "name": "Hobby (Legacy)",
          "legacy": true,
          "price_monthly_usd": 0,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Legacy Cursor plan (existing customers only)." }
        },
        {
          "id": "start-india-legacy",
          "name": "Start (India, Legacy)",
          "legacy": true,
          "price_monthly_inr": 649,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Legacy India-only Cursor plan (INR 649/mo, existing customers only)." }
        },
        {
          "id": "pro-legacy",
          "name": "Pro (Legacy)",
          "preset_id": "cursor-pro-legacy",
          "legacy": true,
          "price_monthly_usd": 20,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Legacy Cursor plan (existing customers only). Replaced by The X Subscription / Grok Build for new signups."
          }
        },
        {
          "id": "pro-plus-legacy",
          "name": "Pro+ (Legacy)",
          "legacy": true,
          "price_monthly_usd": 60,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Legacy Cursor plan (existing customers only)." }
        },
        {
          "id": "ultra-legacy",
          "name": "Ultra (Legacy)",
          "legacy": true,
          "price_monthly_usd": 200,
          "billing": "monthly",
          "limits": { "quota_reset": "Monthly", "notes": "Legacy Cursor plan (existing customers only)." }
        },
        {
          "id": "teams-standard-legacy",
          "name": "Teams Standard (Legacy)",
          "legacy": true,
          "price_monthly_usd": 40,
          "billing": "monthly",
          "unit": "seat",
          "limits": { "quota_reset": "Monthly", "notes": "Per seat. Legacy Cursor plan (existing customers only)." }
        },
        {
          "id": "teams-premium-legacy",
          "name": "Teams Premium (Legacy)",
          "legacy": true,
          "price_monthly_usd": 120,
          "billing": "monthly",
          "unit": "seat",
          "limits": { "quota_reset": "Monthly", "notes": "Per seat. Legacy Cursor plan (existing customers only)." }
        }
      ],
      "api_models": []
    },
    {
      "id": "windsurf",
      "name": "Windsurf",
      "source_url": "https://windsurf.com/pricing",
      "verified": false,
      "plans": [
        {
          "id": "pro",
          "name": "Pro",
          "preset_id": "windsurf-pro",
          "price_monthly_usd": 20,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Carried from the calculator catalog. Not part of the 2026-12-21 verified rate list."
          }
        }
      ],
      "api_models": []
    },
    {
      "id": "replit",
      "name": "Replit",
      "source_url": "https://replit.com/pricing",
      "verified": false,
      "plans": [
        {
          "id": "core",
          "name": "Core",
          "preset_id": "replit-core",
          "price_monthly_usd": 20,
          "billing": "monthly",
          "limits": {
            "quota_reset": "Monthly",
            "notes": "Carried from the calculator catalog. Not part of the 2026-12-21 verified rate list."
          }
        }
      ],
      "api_models": []
    }
  ]
};
})(typeof globalThis !== "undefined" ? globalThis : this);
