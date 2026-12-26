# Building the Stockhaven seller APK

1. In GitHub, open this repository, go to Settings > Secrets and variables > Actions > Variables.
2. Add a variable named SITE_URL with your live site address, for example https://yourdomain.com/
3. Go to the Actions tab, choose "Build Android APK", and click "Run workflow".
4. When it finishes, open the run and download the artifact "stockhaven-seller-apk" (app-debug.apk).

The APK opens the live website inside the app. The PHP and MySQL backend must be hosted on the web server as described in README.txt.
