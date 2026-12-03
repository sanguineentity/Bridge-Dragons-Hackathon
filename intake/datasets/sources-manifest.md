# Downloaded Bridge & Policy Data Sources Manifest

Captured via browser session on `2026-12-03` from the 5 initial data locations.

## 1. 2026 NBI / SNBI Data Files (FHWA)
- **Source Page:** https://www.fhwa.dot.gov/bridge/nbi/nbi_data_2026.cfm (Updated `10/07/2026`)
- **Downloaded File:** [`PA26.geojson`](PA26.geojson) (164,049,826 bytes; Pennsylvania, 23,333 highway bridges)
- **Direct Download URL:** https://www.fhwa.dot.gov/bridge/nbi/2026/GeoJSON/PA26.geojson
- **Other State Formats Available:** `2026/Excel/<ST>26.xlsx`, `2026/JSON/<ST>26.json`, `2026/GeoJSON/<ST>26.geojson` (624,939 bridges total nationally; Guam did not submit in 2026).

## 2. NBI Element-Level Data (CS1–CS4 Decay States)
- **Source Page:** https://www.fhwa.dot.gov/bridge/nbi/element.cfm → https://www.fhwa.dot.gov/bridge/nbi/element2025.cfm (Updated `06/18/2025`)
- **Downloaded File:** [`2025PA_ElementData.zip`](2025PA_ElementData.zip) (1,342,514 bytes; Pennsylvania)
- **Direct Download URL:** https://www.fhwa.dot.gov/bridge/nbi/element/2025/2025PA_ElementData.zip
- **Reference Docs:**
  - Specification for the National Bridge Inventory Bridge Elements: https://www.fhwa.dot.gov/bridge/nbi/131216_a1.pdf
  - XML Element Data Excel Import Instructions: https://www.fhwa.dot.gov/bridge/nbi/element/import_instructions.pdf

## 3. FHWA LTBP InfoBridge Web Portal (Filtered Poor PA Bridges with NBE)
- **Source Page:** https://infobridge.fhwa.dot.gov/Data (accessible without login)
- **Filter Applied:** `2025 NBI Data`, State = `42 - Pennsylvania`, Bridge Condition = `Poor` (2,813 bridges), National Bridge Element Data = `Exists` (1,309 bridges).
- **Downloaded Files:**
  - NBI / Climate / MPO Export: [`Selected_Bridges_December_03_2026_12_59_02.txt`](Selected_Bridges_December_03_2026_12_59_02.txt) (301,125 bytes)
  - NBE Element Export: [`NBEExport_December_03_2026_01_00_47.txt`](NBEExport_December_03_2026_01_00_47.txt) (1,625,721 bytes)

## 4. USDOT / ESRI National Bridge Inventory GIS & REST API
- **Source Page:** https://hub.arcgis.com/datasets/usdot::national-bridge-inventory/about (624,193 records; as of June 20, 2025; updated August 11, 2025)
- **FeatureServer Layer Endpoint:** `https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_National_Bridge_Inventory/FeatureServer/0`
- **GeoJSON Query URL:** `https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_National_Bridge_Inventory/FeatureServer/0/query?outFields=*&where=1%3D1&f=geojson`
- **GeoService Query URL:** `https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_National_Bridge_Inventory/FeatureServer/0/query?outFields=*&where=1%3D1`
- **Metadata XML URL:** `https://www.arcgis.com/sharing/rest/content/items/bd1b6ee967134ea68fac351cef461b5e/info/metadata/metadata.xml?format=default&output=html`
- **Query Notes:** Max Record Count = `2000`, Supported Formats = `JSON, geoJSON, PBF`, Spatial Reference = `4326` (WGS84), Geometry Type = `esriGeometryPoint`, Display Field = `STRUCTURE_NUMBER_008`. (Note: Hub hosted CSV bulk download remained pending/generating, so live FeatureServer REST endpoints were captured.)

## 5. Policy & Grant Rules Reference — H.R. 8870 (119th Congress)
- **Source Page:** https://www.congress.gov/bill/119th-congress/house-bill/8870
- **Downloaded Bill Text PDF:** [`../research/BILLS-119hr8870ih.pdf`](../research/BILLS-119hr8870ih.pdf) (1,790,252 bytes; Introduced in House `05/19/2026`)
- **Title:** H.R. 8870 — BUILD America 250 Act (*Building Unrivaled Infrastructure and Long-term Development for America's 250th Act*)
- **Sponsor:** Rep. Sam Graves [R-MO-6] (House Transportation and Infrastructure)
- **Latest Action:** `05/22/2026` — Ordered to be Reported (Amended) by the Yeas and Nays: `62 - 2`.
- **Key Provisions Observed:** Reauthorizes federal surface transportation (highway, public transportation, rail) through FY2031 including Highway Trust Fund bridge programs and TIFIA; establishes the Surface Transportation Accelerator Grant (STAG) discretionary program; imposes annual EV/PHEV registration fees ($130 EV / $35 PHEV); establishes consolidated state block grant options for transit; and expands state rail safety inspector authority for railroad bridge inspections.
