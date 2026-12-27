# Economics for Aides

[简体中文](README.zh-Hans.md)

## Overview

Compare annual GDP across economies or inspect several measures for one economy. Choose the price basis, check the years with reported values and export the original figures with their source. The interface defaults to English and includes Simplified Chinese.

## Features

- **Compare indicators** uses the [World Bank Indicators API](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures). The reviewed source is World Development Indicators (WDI, ID 2). Other databases and unreviewed indicators are unavailable.
- Choose real GDP per person in 2015 USD, nominal GDP per person in current USD, or purchasing-power-adjusted GDP per person in 2021 international dollars. Total GDP is available in 2015 or current USD. Annual GDP growth is a percentage.
- Switch between table and chart in a comparison result. Values retain the original units. Missing observations stay blank. A year-on-year change requires adjacent observations and a nonzero prior value. Changes in growth rates use percentage points. Compare only years shared by every series. The coverage summary gives the actual latest year for each series.
- **Compare GDP** in Chat offers a sourced table and a separate single-series chart. Chat keeps the source and dates above the data. The table preview shows at most 47 observations. The three-economy example below has 60. If the card is partial, open **Compare indicators**, run the same selection and verify the revision date before using the full result.
- **Favorite indicator** looks back 20 calendar years, including this one, and reports the latest observed year. It only reads a configured economy and measure while allowed. Open the View for a full comparison. In **Edit widgets**, preview a fictional growth rate in small, medium or large. The preview works offline and leaves your selection unchanged.

## Getting started

1. In an authorized Aides installation, enable Economics in the intended Area and allow the World Bank reads you need. No provider account is required.
2. Open **Compare indicators**. Search by code or name and select the exact ID. Search keeps existing selections visible. Enter `*` to list all options. Include aggregates such as WLD only when the comparison calls for them.
3. Choose one measure and up to three economies, or one economy and up to three measures. Select inclusive years from 1960 through the current year, up to 90 observations across all series. Choose **Compare annual indicators**.
4. Check the WDI revision and retrieval time. Use the result’s CSV export to save a UTF-8 copy after review. Keep its credits and date. A later query can reflect source revisions. Recheck the entire interval if a revision intervenes.
5. Save your default codes and years in the View’s configuration. For the dashboard, add **Favorite indicator** and configure a three-letter economy code and an indicator. The widget excludes aggregates. Clearing either selection stops further provider reads.

## Examples

- “Compare real GDP per person for Australia, China and the United States from 2005 to 2024.” Choose AUS, CHN and USA with [NY.GDP.PCAP.KD](https://data.worldbank.org/indicator/NY.GDP.PCAP.KD).
- “Chart annual GDP growth for China since 2010.” Use CHN and [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG). A single Chat trend supports at most 40 years.
- “对比澳大利亚的名义人均 GDP 和购买力平价人均 GDP。” Select AUS, [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) and [NY.GDP.PCAP.PP.KD](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD). Keep the two units separate.

## Requirements

Use Aides 0.8.6 or later with the reviewed World Bank service, native comparison renderer and export approval support. A network connection is required for the public directory and observations. No paid subscription, API key or spreadsheet component is needed. Offline results are unavailable. Wait after a rate limit. An unexpected source, unit, status or definition stops the read for review.

## Permissions

Only the host sends HTTPS GET requests to api.worldbank.org. Directory search text stays with the host. Data requests contain the selected public codes, source, years and pagination. No linked account, private files, contacts, holdings or conversation text is required. Viewing does not grant model use, storage or export. Select the connector explicitly in Chat and approve the model use. Export additionally requires storage permission and an explicit local destination. No indexing, embedding, scheduled synchronization or third-party writes are requested.

Disable the relevant Area operations or remove the binding to stop reads. Recheck grants after upgrading. Exported files are independent user copies and remain after removal. To roll back, restore a previously trusted compatible version and review permissions again.

## Development

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). The published pin predates this source tree’s connectors directory and widget previews. For local testing, use a compatible CLI and SDK from the same checkout. Update the workflow pins together once the reviewed tools are published. Test with a compatible host in an isolated workspace.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Run the EcoN16 server tests and the comparison export suite against the same build. Preview views/series.json and widgets/favorite.json in both languages with synthetic fixtures and all four states. Verify installation and removal in a disposable workspace. Suggested About text is “Compare annual World Bank GDP indicators across economies and export the figures with sources.”

## Contributing

Follow the [contribution guide](CONTRIBUTING.md). Use synthetic cases for malformed pages, missing values, unit changes and rate limits. Each additional indicator needs a source-specific license and definition review before enabling it.

## License

The component code uses the [MIT license](LICENSE). WDI data retains its own [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) attribution. Credit the World Bank and the source organizations shown in the result, retain the links and identify derived calculations. See also total GDP in [constant](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD) and [current](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) US dollars.
