# Santa AR · Barcelona

[Open camera](https://joopsky.github.io/santa-cafe-bcn/) · [Calibration](https://joopsky.github.io/santa-cafe-bcn/?calibrate) · [Print A4](print/A4.pdf)

1. Print the PDF on matte A4 portrait stock at actual size. Check the black tracking square measures 80 mm wide. Preserve the white margin.
2. Keep the existing café poster in place. For new installations only, with the owner's permission, mount the sheet upright on a rigid surface facing the camera, directly behind the centre of the left seat. Position the centre of the black square 80 cm above ground. Keep the entire square clear of the bench back and people.
3. Scan the large top QR, open in Safari or Chrome, allow camera access and step back until the whole bench fits. Aim straight at the smaller bottom square. Sit on the right. If Santa is cropped, step back or turn the phone sideways. If tracking fails, move closer or select manual placement and drag Santa into position.
4. Verify the seat and boots. Take a test photo on both iPhone and Android and check saving and sharing before inviting visitors.

## Calibration

Open the calibration link, start the camera and tap the gear in automatic mode. Set height first, then horizontal and vertical offsets. Positive values move right and down. Distances are centimetres. The installed café poster uses a fitted height of 162 cm, vertical offset +18 cm and 15 cm forward depth. Depth approximates distance toward the camera from the sign. Rotation uses clockwise degrees. Shadow offsets are relative to the boots at default scale. Opacity is a percentage. Close the gear to see the full frame. Save applies on this browser only. Reset then Save restores published values.

To apply to everyone, export JSON and replace both src/config.json and docs/config.json in the [repository](https://github.com/joopsky/santa-cafe-bcn) with that file. Commit to main. Pages publishes docs automatically. Alternatively replace src/config.json and run npm run build before committing both folders. Check in a fresh browser after deployment. Saved local adjustments override published settings.

## Maintenance

Keep the URL, repository name and print scale unchanged. Inspect the sign after rain or movement. See [test report](TEST_REPORT.md).

Source is in src and production in docs. Use Node 24, npm ci, npm run build, npx playwright install chromium webkit, then npm test. Set WEBKIT=1 in the environment for Windows WebKit simulation. For a live check run node test.cjs https://joopsky.github.io/santa-cafe-bcn/ . Tests save simulator screenshots in the parent directory.

The build compiles ArUco MIP 36h12 ID 25 into docs/target.json and print/marker.svg. The detector loads this single code as local ID 0. Run python -m pip install -r requirements.txt and python sign.py to regenerate the print set and check both QR codes. The script checks the live page first. The optimized transparent image is included. Optional asset.py takes the original noel.png path as its argument to reproduce the crop.

At close range Santa's projected size is limited so he fits more easily. Step back until he starts getting smaller before calibrating seat and boot alignment. The limit also applies to captured photos.

Use the A4 layout only. The marker centre is 48 mm above the bottom edge. At longer distances a minimum size keeps Santa visible and may affect boot alignment. Move closer for calibration.

