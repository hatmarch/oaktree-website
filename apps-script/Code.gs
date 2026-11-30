// Adds a custom menu to Google Sheets when opened
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Website')
    .addItem('Publish Changes', 'publishToCloudflare')
    .addToUi();
}

// Sends an authenticated POST request to the Worker /revalidate endpoint
function publishToCloudflare() {
  const ui = SpreadsheetApp.getUi();
  const scriptProperties = PropertiesService.getScriptProperties();
  // Be sure to setup this script property separately.
  const secret = scriptProperties.getProperty('REVALIDATE_SECRET');
  const workerUrl = 'https://oaktree-website.mwhildenbrand.workers.dev/revalidate';

  if (!secret) {
    ui.alert('Error: REVALIDATE_SECRET is missing in Script Properties.');
    return;
  }

  try {
    const response = UrlFetchApp.fetch(workerUrl, {
      method: 'post',
      headers: {
        'Authorization': 'Bearer ' + secret,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify({
        triggeredBy: Session.getActiveUser().getEmail(),
        timestamp: new Date().toISOString()
      }),
      muteHttpExceptions: true
    });

    if (response.getResponseCode() === 200) {
      const data = JSON.parse(response.getContentText());
      ui.alert('Success! Website events listing updated — ' + data.count + ' event(s) published.');
    } else {
      let message = response.getContentText();
      try {
        const err = JSON.parse(message).error;
        if (err && err.code) message = err.code + ': ' + err.message;
      } catch (e) {} // non-JSON body — show raw text
      ui.alert('Failed (' + response.getResponseCode() + '): ' + message);
    }
  } catch (error) {
    ui.alert('Network Error: ' + error.toString());
  }
}
