const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const ICON = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFF" android:pathData="M6,2h12a2,2 0 0,1 2,2v16a2,2 0 0,1 -2,2H6a2,2 0 0,1 -2,-2V4a2,2 0 0,1 2,-2zM8,7v2h8V7zM8,11v2h8v-2zM8,15v2h5v-2z"/>
</vector>
`;

module.exports = (config) => {
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application[0];
    const activityName = '.QuickSaveActivity';
    const filter = (action) => ({
      action: [{ $: { 'android:name': action } }],
      category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
      data: [{ $: { 'android:mimeType': 'text/plain' } }],
    });
    app.activity = (app.activity || []).filter((a) => a.$['android:name'] !== activityName);
    app.activity.push({
      $: {
        'android:name': activityName,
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
    const serviceName = '.QuickSaveTileService';
    app.service = (app.service || []).filter((s) => s.$['android:name'] !== serviceName);
    app.service.push({
      $: {
        'android:name': serviceName,
        'android:label': 'Save to Void',
        'android:icon': '@drawable/ic_qs_void',
        'android:exported': 'true',
        'android:permission': 'android.permission.BIND_QUICK_SETTINGS_TILE',
      },
      'intent-filter': [
        { action: [{ $: { 'android:name': 'android.service.quicksettings.action.QS_TILE' } }] },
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
      for (const f of ['QuickSaveActivity.kt', 'QuickSaveTileService.kt']) {
        fs.copyFileSync(path.join(__dirname, 'quick-save', f), path.join(dir, f));
      }
      const res = path.join(c.modRequest.platformProjectRoot, 'app/src/main/res/drawable');
      fs.mkdirSync(res, { recursive: true });
      fs.writeFileSync(path.join(res, 'ic_qs_void.xml'), ICON);
      return c;
    },
  ]);
};
