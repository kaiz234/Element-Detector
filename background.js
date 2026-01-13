chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    sehlEnabled: {
      "bac.edu.my": true,
      "iact.edu.my": true,
      "baccollege.edu.my": true,
      "unimy.edu.my": true,
      "reliance.edu.my": true,
      "veritas.edu.my": true,
      "bac.edu.sg": true,
      "giveback.my": true,
      "hrdacademy.asia": true,
      "courseadvisor.asia": true
    }
  });
});
