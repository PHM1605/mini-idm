const videoMimeTypes = [
  "video/mp4",
  "video/webm",
  "application/vnd.apple.mpegurl", // .m3u8
  "application/dash+xml"
];

browser.webRequest.onHeadersReceived.addListener(
  details => {
    const headers = details.responseHeaders.map(header => ({
      name: header.name.toLowerCase(),
      value: header.value
    }));
    // find the header of type <content-type>
    const content_type = headers.find(header=>header.name==="content-type");
    const content_length = headers.find(header=>header.name==="content-length");
    // skip unless clearly a video or HLS/DASH
    if (!content_type || !videoMimeTypes.some(type=>content_type.value.includes(type))) return;

    const size = content_length ? parseInt(content_length.value) : null;
    const entry = {
      url: details.url,
      type: content_type.value.split(";")[0],
      size 
    }

    browser.storage.local.get("foundVideos").then(({foundVideos=[]}) => {
      if (!foundVideos.find(vid=>vid.url === entry.url)) {
        foundVideos.push(entry);
        browser.storage.local.set({foundVideos});
        console.log("Captured ", entry);
      }
    });
  },
  { urls: ["<all_urls>"] },
  ["responseHeaders"]
);

// Clear stored videos when navigating to a new top-level page
browser.webNavigation.onCommitted.addListener(details => {
  // only clear when a full page load (not iframe, not subresources)
  if (details.frameId === 0) {
    browser.storage.local.set({foundVideos: []});
    console.log("Clear old video list for new page: ", details.url);
  }
})