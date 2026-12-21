const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = (config) => {
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application[0];
    const name = '.QuickSaveActivity';
    const filter = (action) => ({
      action: [{ $: { 'android:name': action } }],
      category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
      data: [{ $: { 'android:mimeType': 'text/plain' } }],
    });
    app.activity = (app.activity || []).filter((a) => a.$['android:name'] !== name);
    app.activity.push({
      $: {
        'android:name': name,
        'android:label': 'Save to Void',
        'android:exported': 'true',
        'android:theme': '@android:style/Theme.Translucent.NoTitleBar',
        'android:taskAffinity': '',
        'android:excludeFromRecents': 'true',
        'android:noHistory': 'true',
      },
      'intent-filter': [
        filter('android.intent.action.PROCESS_TEXT'),
        filter('android.intent.action.SEND'),
      ],
    });
    return c;
  });

  return withDangerousMod(config, [
    'android',
    (c) => {
      const dir = path.join(
        c.modRequest.platformProjectRoot,
        'app/src/main/java/com/voidapp/journal'
      );
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(
        path.join(__dirname, 'quick-save/QuickSaveActivity.kt'),
        path.join(dir, 'QuickSaveActivity.kt')
      );
      return c;
    },
  ]);
};
