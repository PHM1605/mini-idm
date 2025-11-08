function formatSize(bytes) { 
  if (!bytes) return "-";
  const units = ["B", "KB", "MB", "GB"];
  let i=0;
  while (bytes>=1024 && i<units.length-1) {
    bytes /= 1024;
    i++;
  }
  return bytes.toFixed(1) + " " + units[i];
}

async function refreshList() {
  const list = document.getElementById("videoList");
  list.innerHTML = "";
  const {foundVideos=[]} = await browser.storage.local.get("foundVideos");

  if (foundVideos.length === 0) {
    list.innerHTML = "<li><i>No videos detected yet.</i></li>";
    return;
  }
  for (const v of foundVideos.slice(-10).reverse()) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = v.url.split("/").pop().slice(0, 40);
    a.title = v.url;
    a.onclick = () => {

      // browser.downloads.download({url: v.url});
      browser.tabs.executeScript({
        code: `
          const a = document.createElement('a');
          a.href = '${v.url}';
          a.download = '';
          document.body.appendChild(a);
          a.click();
          a.remove();
        `
      })
      window.close();
    }

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = `${v.type} • ${formatSize(v.size)}`;

    li.appendChild(a);
    li.appendChild(meta);
    list.appendChild(li);
  }
}

// Click on "clear" button will refresh and capture a new list
document.getElementById("clear").onclick = () => {
  browser.storage.local.set({foundVideos: []}).then(refreshList);
};

refreshList();