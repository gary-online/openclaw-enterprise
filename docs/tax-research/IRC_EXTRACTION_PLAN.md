# IRC (Title 26) Extraction Plan

## Summary

The entire Internal Revenue Code (Title 26 of the U.S. Code) is available as a **free bulk download** from the Office of the Law Revision Counsel (OLRC) at `uscode.house.gov`. No scraping required.

## Download Source

**Base URL:** `https://uscode.house.gov/download/download.shtml`

### Direct Download Links (Current Release: PL 119-73, except 119-60)

| Format | URL | Notes |
|--------|-----|-------|
| **XML (USLM)** | `https://uscode.house.gov/download/releasepoints/us/pl/119/73not60/xml_usc26@119-73not60.zip` | ✅ **Recommended** — structured, parseable |
| HTM | `https://uscode.house.gov/download/releasepoints/us/pl/119/73not60/htm_usc26@119-73not60.zip` | HTML rendering |
| PDF | `https://uscode.house.gov/download/releasepoints/us/pl/119/73not60/pdf_usc26@119-73not60.zip` | Print-ready, not searchable |

**URL Pattern:** `https://uscode.house.gov/download/releasepoints/us/pl/{release-point}/{format}_usc26@{release-point}.zip`

> **Note:** The release point suffix encodes exceptions (e.g., `119-73not60` means "through PL 119-73, except PL 119-60"). Check the download page for the current release point name.

### Already Downloaded

The XML zip is saved at: `docs/tax-research/xml_usc26.zip`

## File Details

| Property | Value |
|----------|-------|
| Zip size | **7.9 MB** |
| Uncompressed | **53.2 MB** (single file: `usc26.xml`) |
| Format | USLM XML (United States Legislative Markup) |
| Schema | `http://xml.house.gov/schemas/uslm/1.0` (USLM-1.0.15.xsd) |
| Encoding | UTF-8 |
| Created | 2026-01-12 |
| Publisher | OLRC (Office of the Law Revision Counsel) |

## Structure of Title 26

The XML is one monolithic file with this hierarchy:

```
<uscDoc>
  <meta>...</meta>
  <main>
    <title identifier="/us/usc/t26">
      <subtitle>          — 11 subtitles (A through K)
        <chapter>         — 72 chapters
          <subchapter>    — varies
            <part>        — varies
              <section>   — 2,275 sections total
                <subsection>
                  <paragraph>
                    <subparagraph>
                      <clause>
                        <subclause>
```

### Scale

| Element | Count |
|---------|-------|
| Subtitles | 11 |
| Chapters | 72 |
| Sections | **2,275** |
| XML file size | 53.2 MB |

## XML Structure (Key Elements)

Each section looks like:
```xml
<section identifier="/us/usc/t26/s1">
  <num value="1">§1.</num>
  <heading>Tax imposed</heading>
  <subsection identifier="/us/usc/t26/s1/a">
    <num value="a">(a)</num>
    <heading>Married individuals filing joint returns...</heading>
    <paragraph>...</paragraph>
  </subsection>
</section>
```

Key attributes:
- `identifier` — canonical URI path (e.g., `/us/usc/t26/s199A`)
- `<num value="...">` — section/subsection number
- `<heading>` — section title
- `<ref href="...">` — cross-references to other sections/statutes

## Recommended Extraction Strategy

### Option A: Direct XML Querying (Fastest to implement)
1. Extract `usc26.xml` from the zip
2. Use `lxml` or `xml.etree.ElementTree` in Python to parse
3. XPath queries for specific sections: `//section[@identifier="/us/usc/t26/s199A"]`
4. **Pros:** Zero preprocessing, full fidelity, cross-references preserved
5. **Cons:** 53 MB parse time (~2-5 seconds), XML namespace handling required

### Option B: Split into Per-Section Files (Best for frequent lookups)
1. Parse the XML and extract each `<section>` element
2. Save as individual files: `sections/s1.xml`, `sections/s199A.xml`, etc.
3. Create an index JSON: `{"s199A": {"title": "Qualified business income", "subtitle": "A", "chapter": "1", "file": "sections/s199A.xml"}}`
4. **Pros:** Instant lookups, small files, easy to grep
5. **Cons:** One-time processing step

### Option C: Convert to SQLite (Best for complex queries)
1. Parse XML into a SQLite database with tables:
   - `sections` (id, number, heading, full_text, subtitle, chapter, subchapter, part)
   - `cross_references` (from_section, to_section, context)
2. Full-text search index on section content
3. **Pros:** FTS5 search, relational queries, tiny footprint
4. **Cons:** Loses some XML formatting

### Recommendation: **Option A first, Option C later**

Start with direct XML parsing (zero setup), build the SQLite index when we need faster/repeated queries.

## Quick Start

```bash
# Download (already done)
cd docs/tax-research
curl -LO "https://uscode.house.gov/download/releasepoints/us/pl/119/73not60/xml_usc26@119-73not60.zip"

# Extract
python3 -c "import zipfile; zipfile.ZipFile('xml_usc26.zip').extractall('.')"

# Query a section (example: Section 199A)
python3 -c "
import xml.etree.ElementTree as ET
ns = {'uslm': 'http://xml.house.gov/schemas/uslm/1.0'}
tree = ET.parse('usc26.xml')
sec = tree.find('.//uslm:section[@identifier=\"/us/usc/t26/s199A\"]', ns)
print(ET.tostring(sec, encoding='unicode')[:2000] if sec else 'Not found')
"
```

## Additional Resources

- **USLM Schema + CSS:** https://uscode.house.gov/download/resources/schemaandcss.zip
- **USLM User Guide (PDF):** https://uscode.house.gov/download/resources/USLM-User-Guide.pdf
- **All titles (entire USC):** Replace `usc26` with `usc-all` in the URL pattern
- **Prior release points:** https://uscode.house.gov/download/priorreleasepoints.htm
- **Currency info:** https://uscode.house.gov/currency/currency.shtml

## Notes

- Title 26 is **not enacted as positive law** (the Statutes at Large remain authoritative, but the Code is prima facie evidence)
- Updates happen as new public laws are enacted — check the download page for the latest release point
- The XML preserves amendment notes, editorial notes, cross-references, and effective date information
- No authentication or API key required — fully public data
