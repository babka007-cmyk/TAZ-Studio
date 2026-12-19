# TAZ Studio
Zcash Build Weekend Kazakhstan · Developer Tools & Infrastructure

## 1. Team
- Participant: Bauka ([@babka007-cmyk](https://github.com/babka007-cmyk))
- Role: Solo participant and project owner.
- Contribution: Set the hackathon goal and provided the organizer’s requirements. The AI-assisted implementation is described below.

## 2. Project Description
A payment QR can be readable and still request ten times the intended amount. TAZ Studio lets wallet developers and student teams create a Zcash Testnet request and compare the exported QR or another URI with the original form. The Russian interface identifies the changed fields.

## 3. Zcash Integration
The tool encodes and parses a subset of [ZIP 321](https://zips.z.cash/zip-0321). A developer can check one QR or compare up to 100 URIs with the form. The JSON report contains row numbers, statuses and changed field names or errors. It omits the payment details. Use a trusted reference. Only the person with access to the browser or input files needs to see the raw requests.

## 4. Installation
Use a current desktop browser. Libraries are bundled locally. Node 20+ is optional for automated tests and command-line use. Extract all files together.

## 5. Running the Project
Extract the archive and open dist/index.html in a modern browser. No install, wallet, funds or server required. For localhost, run python -m http.server 8000 --directory dist and open http://localhost:8000.

## 6. Testing
1. Keep the public ZIP 321 sample address and enter 0.025 TAZ and Актөбе 🚀. Save PNG.
2. Select Проверить and load the PNG. Expect all fields to match.
3. Change amount=0.025 to amount=0.25 in the URI. Expect a warning about the amount even though the format is valid.
4. Append &amount=2. Expect rejection and no QR. Return to Создать and change the last character of the sample address to q to see a checksum error.
5. Optional automation with Node 20+ from the repository root — node test.cjs. The tests use the bundled libraries, covering three QR round trips and thirteen rejected inputs.

6. Click “Проверить 4 примера” under the QR. Expect one match, one amount change, one memo change, and one rejected duplicate amount. Export the JSON. Change the reference to confirm that comparisons refresh.

### Batch mode for developer workflows
Run `node audit.cjs < examples.txt` from a shell (on Windows use cmd.exe). Line one is the trusted original. Following lines are numbered starting at 1. Expect the four results above and exit code 1. A file with only matches returns 0. A missing or invalid reference or missing candidates returns 2. Redirect JSON to a file to integrate the check into a build. Keep real input files out of source control.

Tests also check the memo encoding from the ZIP 321 example, equal decimal representations, changed fields and report redaction. The fixture uses only the supported portion of that example, omitting the message parameter.

## 7. Project Limitations
Implements a narrow subset of https://zips.z.cash/zip-0321 using the published Sapling test vector. One lowercase Testnet recipient, positive decimal TAZ amount with up to eight decimal places, optional UTF-8 memo encoded as unpadded Base64URL. Testnet Sapling Bech32 and Unified Bech32m checks cover prefix, checksum and payload length constraints only. No curve or internal Unified receiver validation. Other ZIP 321 fields, transparent addresses, binary memos and multiple recipients are unsupported. Trailing fractional zeroes are ignored. A match compares decoded field values, not byte-for-byte equality. No live wallet or blockchain transaction was tested.

## Privacy and risks
Processing is local. No keys, accounts, analytics or API requests. Anyone with the URI, clipboard contents or PNG can read the memo. Use test data only. A match is meaningful only against an independently trusted original. This tool cannot establish ownership, authenticate recipients, send funds or confirm settlement.

## Implementation and attribution
Created for the weekend using substantial OpenAI Codex assistance for the interface, URI logic, integration, tests and documentation. No earlier custom project imported. dist/core.js handles requests, dist/ui.js manages browser interaction. dist/vendor.js bundles npm qrcode, jsqr and bech32 with esbuild. See dist/licenses.txt for third-party notices.
